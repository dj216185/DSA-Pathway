"""
LLM Service — AWS Bedrock with sequential model fallbacks.

Fallback chain (all confirmed working on this account):
  1. qwen.qwen3-coder-30b-a3b-v1:0       PRIMARY — Qwen3 Coder 30B
  2. qwen.qwen3-next-80b-a3b             Qwen3 Next 80B
  3. amazon.nova-lite-v1:0              Nova Lite
  4. amazon.nova-pro-v1:0               Nova Pro
  5. meta.llama3-70b-instruct-v1:0      Llama 70B
  6. mistral.mixtral-8x7b-instruct-v0:1 Mixtral 8x7B
  7. amazon.nova-micro-v1:0             Nova Micro
  8. meta.llama3-8b-instruct-v1:0       Llama 8B
  9. mistral.mistral-7b-instruct-v0:2   last resort

Each model is tried in order. Any failure (throttle, timeout, bad JSON,
service error) moves immediately to the next model.
"""
import json
import os
import re
import time
from typing import Optional

import boto3
from botocore.config import Config
from botocore.exceptions import ClientError

# ── Config ────────────────────────────────────────────────────────────────────

AWS_ACCESS_KEY_ID     = os.getenv("AWS_ACCESS_KEY_ID")
AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")
AWS_REGION            = os.getenv("AWS_BEDROCK_REGION", "us-east-1")

# Per-call timeout in seconds. Must stay well below gunicorn --timeout (300s).
_CONNECT_TIMEOUT = int(os.getenv("LLM_CONNECT_TIMEOUT", "10"))
_READ_TIMEOUT    = int(os.getenv("LLM_READ_TIMEOUT",    "60"))

# Sequential fallback chain — tried in order until one succeeds.
_MODEL_CHAIN = [
    "qwen.qwen3-coder-30b-a3b-v1:0",       # PRIMARY
    "qwen.qwen3-next-80b-a3b",              # Qwen3 Next 80B
    "amazon.nova-lite-v1:0",
    "amazon.nova-pro-v1:0",
    "meta.llama3-70b-instruct-v1:0",
    "mistral.mixtral-8x7b-instruct-v0:1",
    "amazon.nova-micro-v1:0",
    "meta.llama3-8b-instruct-v1:0",
    "mistral.mistral-7b-instruct-v0:2",
]

def _make_client():
    kwargs = dict(
        service_name="bedrock-runtime",
        region_name=AWS_REGION,
        config=Config(
            connect_timeout=_CONNECT_TIMEOUT,
            read_timeout=_READ_TIMEOUT,
            retries={"max_attempts": 1},   # we handle retries ourselves
        ),
    )
    if AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY:
        kwargs["aws_access_key_id"]     = AWS_ACCESS_KEY_ID
        kwargs["aws_secret_access_key"] = AWS_SECRET_ACCESS_KEY
    return boto3.client(**kwargs)

_client = None

def _get_client():
    global _client
    if _client is None:
        _client = _make_client()
    return _client


# ── JSON helpers ──────────────────────────────────────────────────────────────

def _extract_json(text: str) -> str:
    """
    Return the first complete {...} block from text.
    Walks braces so trailing text / markdown fences don't break extraction.
    Raises ValueError if no valid JSON object is found.
    """
    text = text.strip()

    # Strip markdown code fences if present
    text = re.sub(r"^```(?:json)?\s*\n?", "", text, flags=re.IGNORECASE)
    text = re.sub(r"\n?```\s*$", "", text).strip()

    start = text.find("{")
    if start == -1:
        raise ValueError("No JSON object found in response")

    depth = 0
    in_string = False
    escape_next = False
    for i, ch in enumerate(text[start:], start):
        if escape_next:
            escape_next = False
            continue
        if ch == "\\" and in_string:
            escape_next = True
            continue
        if ch == '"':
            in_string = not in_string
            continue
        if in_string:
            continue
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                candidate = text[start : i + 1]
                json.loads(candidate)   # raises JSONDecodeError if invalid
                return candidate

    raise ValueError("JSON object not properly closed")


# ── Core caller ───────────────────────────────────────────────────────────────

def _call_model(model_id: str, system: str, user_prompt: str,
                temperature: float, max_tokens: int, json_mode: bool) -> str:
    """
    Invoke one Bedrock model via the Converse API.
    Returns the response text, or raises on any error.
    """
    client = _get_client()

    response = client.converse(
        modelId=model_id,
        system=[{"text": system}],
        messages=[{"role": "user", "content": [{"text": user_prompt}]}],
        inferenceConfig={
            "maxTokens": max_tokens,
            "temperature": temperature,
        },
    )

    content = response["output"]["message"]["content"]
    text = content[0]["text"] if content else None

    if not text:
        raise ValueError("Model returned empty content")

    if json_mode:
        text = _extract_json(text)   # raises if not valid JSON

    return text


# ── Public API ────────────────────────────────────────────────────────────────

def call_llm(
    prompt: str,
    model: Optional[str] = None,
    temperature: float = 0.7,
    max_output_tokens: int = 2048,
    json_mode: bool = False,
) -> str:
    """
    Call the LLM with automatic model fallback across the entire chain.

    - Tries each model in _MODEL_CHAIN (inserting explicit `model` at front).
    - Any failure (throttle, timeout, bad JSON, service error) moves to next.
    - json_mode=True enforces JSON-only system instruction + validates output.
    - Raises RuntimeError only when EVERY model in the chain has failed.
    """
    if not AWS_ACCESS_KEY_ID or not AWS_SECRET_ACCESS_KEY:
        raise ValueError(
            "AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY must be set"
        )

    # Build deduplicated chain, explicit model at front if given
    chain = list(_MODEL_CHAIN)
    if model:
        if model in chain:
            chain.remove(model)
        chain.insert(0, model)

    system = (
        "You are a technical assistant. "
        "Return ONLY a valid JSON object — no markdown, no code fences, "
        "no explanation text before or after the JSON."
        if json_mode
        else "Be precise and factual. Provide concise, helpful insights."
    )

    errors: list[str] = []
    for model_id in chain:
        try:
            text = _call_model(
                model_id=model_id,
                system=system,
                user_prompt=prompt,
                temperature=temperature,
                max_tokens=max_output_tokens,
                json_mode=json_mode,
            )
            if errors:
                print(f"[LLM] Success on fallback model={model_id} "
                      f"(after {len(errors)} failure(s))")
            else:
                print(f"[LLM] Success: model={model_id}")
            return text

        except ClientError as e:
            code = e.response["Error"]["Code"]
            msg  = e.response["Error"]["Message"][:120]
            err  = f"{model_id}: {code} — {msg}"
        except Exception as e:
            err = f"{model_id}: {type(e).__name__}: {str(e)[:120]}"

        print(f"[LLM] Failed — {err}")
        errors.append(err)
        time.sleep(0.5)   # brief pause before trying next model

    raise RuntimeError(
        f"All {len(chain)} Bedrock models failed.\n"
        + "\n".join(f"  • {e}" for e in errors)
    )
