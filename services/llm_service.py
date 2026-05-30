"""
LLM Service — AWS Bedrock, 3-singleton round-robin client pool.

Architecture
────────────
• 3 boto3 singleton clients (CLIENT_POOL[0..2]), each with its own
  HTTP connection pool.  Clients are lazy-initialised and reused.
• For regular calls  → round-robin across all three clients.
• For parallel batch → each task is pinned to one dedicated client so
  all three HTTP calls are issued concurrently with no contention.

Per-task model chains  (3 primary  +  2 fallback  =  5 per task)
─────────────────────────────────────────────────────────────────
  Task 0  (Architecture diagrams)
    Primary:  Qwen3-Coder-30B → Qwen3-Next-80B → Nova-Lite
    Fallback: Nova-Pro         → Llama3-70B

  Task 1  (Deep analysis — requirements, curveballs, costs, tradeoffs)
    Primary:  Qwen3-Next-80B → Nova-Pro       → Nova-Lite
    Fallback: Llama3-70B     → Mixtral-8x7B

  Task 2  (Interview prep — bottlenecks, stages, tips)
    Primary:  Nova-Lite      → Qwen3-Coder-30B → Qwen3-Next-80B
    Fallback: Llama3-70B     → Nova-Micro
"""
import json
import os
import re
import threading
import time
from typing import Optional

import boto3
from botocore.config import Config
from botocore.exceptions import ClientError

# ── Config ─────────────────────────────────────────────────────────────────

AWS_ACCESS_KEY_ID     = os.getenv("AWS_ACCESS_KEY_ID")
AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")
AWS_REGION            = os.getenv("AWS_BEDROCK_REGION", "us-east-1")

_CONNECT_TIMEOUT = int(os.getenv("LLM_CONNECT_TIMEOUT", "10"))
_READ_TIMEOUT    = int(os.getenv("LLM_READ_TIMEOUT",    "60"))

# ── Per-task model chains  (3 primary + 2 fallback) ─────────────────────────

TASK_CHAINS: dict[int, list[str]] = {
    0: [                                         # Architecture diagrams
        "qwen.qwen3-coder-30b-a3b-v1:0",         # primary 1
        "qwen.qwen3-next-80b-a3b",               # primary 2
        "amazon.nova-lite-v1:0",                 # primary 3
        "amazon.nova-pro-v1:0",                  # fallback 1
        "meta.llama3-70b-instruct-v1:0",         # fallback 2
    ],
    1: [                                         # Deep analysis
        "qwen.qwen3-next-80b-a3b",               # primary 1
        "amazon.nova-pro-v1:0",                  # primary 2
        "amazon.nova-lite-v1:0",                 # primary 3
        "meta.llama3-70b-instruct-v1:0",         # fallback 1
        "mistral.mixtral-8x7b-instruct-v0:1",   # fallback 2
    ],
    2: [                                         # Interview prep
        "amazon.nova-lite-v1:0",                 # primary 1
        "qwen.qwen3-coder-30b-a3b-v1:0",         # primary 2
        "qwen.qwen3-next-80b-a3b",               # primary 3
        "meta.llama3-70b-instruct-v1:0",         # fallback 1
        "amazon.nova-micro-v1:0",                # fallback 2
    ],
}

# Generic round-robin chain used by non-task call_llm()
_ROUND_ROBIN_CHAIN = [
    "qwen.qwen3-coder-30b-a3b-v1:0",
    "qwen.qwen3-next-80b-a3b",
    "amazon.nova-lite-v1:0",
    "amazon.nova-pro-v1:0",
    "meta.llama3-70b-instruct-v1:0",
    "mistral.mixtral-8x7b-instruct-v0:1",
    "amazon.nova-micro-v1:0",
    "meta.llama3-8b-instruct-v1:0",
    "mistral.mistral-7b-instruct-v0:2",
]

# ── 3-singleton client pool ──────────────────────────────────────────────────

_CLIENT_POOL: list[Optional[object]] = [None, None, None]
_POOL_LOCK   = threading.Lock()
_RR_COUNTER  = 0


def _make_client():
    kwargs: dict = dict(
        service_name="bedrock-runtime",
        region_name=AWS_REGION,
        config=Config(
            connect_timeout=_CONNECT_TIMEOUT,
            read_timeout=_READ_TIMEOUT,
            retries={"max_attempts": 1},
        ),
    )
    if AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY:
        kwargs["aws_access_key_id"]     = AWS_ACCESS_KEY_ID
        kwargs["aws_secret_access_key"] = AWS_SECRET_ACCESS_KEY
    return boto3.client(**kwargs)


def _client_at(idx: int):
    """Return (or lazily create) the singleton client at pool index idx."""
    with _POOL_LOCK:
        if _CLIENT_POOL[idx] is None:
            _CLIENT_POOL[idx] = _make_client()
            print(f"[LLM] Initialised client pool[{idx}]")
        return _CLIENT_POOL[idx]


def _next_client():
    """Round-robin: return (idx, client) cycling through 0 → 1 → 2 → 0 …"""
    global _RR_COUNTER
    with _POOL_LOCK:
        idx = _RR_COUNTER % 3
        _RR_COUNTER += 1
    return idx, _client_at(idx)


# ── JSON helpers ─────────────────────────────────────────────────────────────

def _extract_json(text: str) -> str:
    """
    Walk the brace tree to extract the first complete {...} JSON object.
    Handles markdown fences, trailing text, and escaped quotes.
    Raises ValueError if no valid JSON object is found.
    """
    text = text.strip()
    text = re.sub(r"^```(?:json)?\s*\n?", "", text, flags=re.IGNORECASE)
    text = re.sub(r"\n?```\s*$", "", text).strip()

    start = text.find("{")
    if start == -1:
        raise ValueError("No JSON object found in response")

    depth, in_str, esc = 0, False, False
    for i, ch in enumerate(text[start:], start):
        if esc:
            esc = False
            continue
        if ch == "\\" and in_str:
            esc = True
            continue
        if ch == '"':
            in_str = not in_str
            continue
        if in_str:
            continue
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                candidate = text[start: i + 1]
                json.loads(candidate)   # validate
                return candidate
    raise ValueError("JSON object not closed")


# ── Core per-model caller ────────────────────────────────────────────────────

def _invoke(client, model_id: str, system: str, prompt: str,
            temperature: float, max_tokens: int, json_mode: bool) -> str:
    """Single model invocation via Bedrock Converse API. Raises on any error."""
    resp = client.converse(
        modelId=model_id,
        system=[{"text": system}],
        messages=[{"role": "user", "content": [{"text": prompt}]}],
        inferenceConfig={"maxTokens": max_tokens, "temperature": temperature},
    )
    content = resp["output"]["message"]["content"]
    text = content[0]["text"] if content else None
    if not text:
        raise ValueError("Empty content from model")
    if json_mode:
        text = _extract_json(text)
    return text


# ── Public API ───────────────────────────────────────────────────────────────

def call_llm_for_task(
    task_idx: int,
    prompt: str,
    temperature: float = 0.5,
    max_output_tokens: int = 3000,
    json_mode: bool = True,
) -> str:
    """
    Parallel-safe call pinned to client pool[task_idx] using that task's
    dedicated model chain (3 primary + 2 fallback).

    Designed for concurrent invocation: each task_idx uses its own boto3
    client so all three tasks issue HTTP requests simultaneously.
    """
    if not AWS_ACCESS_KEY_ID or not AWS_SECRET_ACCESS_KEY:
        raise ValueError("AWS credentials not set")

    chain  = TASK_CHAINS.get(task_idx, _ROUND_ROBIN_CHAIN)
    client = _client_at(task_idx)
    system = (
        "You are a senior Staff Engineer. "
        "Return ONLY a valid JSON object — no markdown, no code fences, "
        "no text outside the JSON."
        if json_mode
        else "You are a senior Staff Engineer. Be precise and thorough."
    )

    errors: list[str] = []
    for model_id in chain:
        try:
            text = _invoke(client, model_id, system, prompt,
                           temperature, max_output_tokens, json_mode)
            label = "primary" if chain.index(model_id) < 3 else "fallback"
            print(f"[LLM task={task_idx}] OK {label} model={model_id}")
            return text
        except ClientError as e:
            err = f"{model_id}: {e.response['Error']['Code']}"
        except Exception as e:
            err = f"{model_id}: {type(e).__name__}: {str(e)[:100]}"
        print(f"[LLM task={task_idx}] FAIL {err}")
        errors.append(err)
        time.sleep(0.5)

    raise RuntimeError(
        f"Task {task_idx}: all {len(chain)} models failed.\n"
        + "\n".join(f"  • {e}" for e in errors)
    )


def call_llm(
    prompt: str,
    model: Optional[str] = None,
    temperature: float = 0.7,
    max_output_tokens: int = 2048,
    json_mode: bool = False,
) -> str:
    """
    General-purpose call with round-robin client selection and full
    fallback chain. Used by all non-parallel LLM calls in the app.
    """
    if not AWS_ACCESS_KEY_ID or not AWS_SECRET_ACCESS_KEY:
        raise ValueError("AWS credentials not set")

    chain = list(_ROUND_ROBIN_CHAIN)
    if model:
        if model in chain:
            chain.remove(model)
        chain.insert(0, model)

    system = (
        "You are a technical assistant. Return ONLY a valid JSON object — "
        "no markdown, no code fences, no text outside the JSON."
        if json_mode
        else "Be precise and factual. Provide concise, helpful insights."
    )

    errors: list[str] = []
    for model_id in chain:
        _, client = _next_client()
        try:
            text = _invoke(client, model_id, system, prompt,
                           temperature, max_output_tokens, json_mode)
            if errors:
                print(f"[LLM] OK fallback model={model_id} "
                      f"(after {len(errors)} failure(s))")
            else:
                print(f"[LLM] OK model={model_id}")
            return text
        except ClientError as e:
            err = f"{model_id}: {e.response['Error']['Code']}"
        except Exception as e:
            err = f"{model_id}: {type(e).__name__}: {str(e)[:100]}"
        print(f"[LLM] FAIL {err}")
        errors.append(err)
        time.sleep(0.5)

    raise RuntimeError(
        f"All {len(chain)} models failed.\n"
        + "\n".join(f"  • {e}" for e in errors)
    )
