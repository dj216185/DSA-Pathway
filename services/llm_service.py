"""
LLM Service — OpenRouter with sequential model fallbacks.

Model priority (all free-tier):
  1. moonshotai/kimi-k2.6:free         (primary)
  2. deepseek/deepseek-v4-flash:free   (fallback 1)
  3. google/gemma-4-31b-it:free        (fallback 2)
  4. google/gemma-4-26b-a4b-it:free    (fallback 3)
  5. minimax/minimax-m2.5:free         (fallback 4)

Each model is tried with json_mode when requested.
If a model fails for any reason (rate limit, timeout, bad JSON, etc.)
the next one is tried automatically.
"""
import json
import os
import re
import time
from typing import Optional

import requests

# ── Config ────────────────────────────────────────────────────────────────────

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

# Per-request HTTP timeout (seconds). Must be < gunicorn --timeout (300s).
_HTTP_TIMEOUT = int(os.getenv("LLM_HTTP_TIMEOUT", "60"))

# Sequential fallback chain — tried in order until one succeeds.
_MODEL_CHAIN = [
    "moonshotai/kimi-k2.6:free",
    "deepseek/deepseek-v4-flash:free",
    "google/gemma-4-31b-it:free",
    "google/gemma-4-26b-a4b-it:free",
    "minimax/minimax-m2.5:free",
]

_HEADERS = {
    "Content-Type": "application/json",
    "HTTP-Referer": "https://dsa-pathway.onrender.com",
    "X-Title": "DSA-Pathway",
}


# ── JSON extraction helpers ───────────────────────────────────────────────────

def _extract_json_str(text: str) -> str:
    """Return the first complete {...} block from text, or raise ValueError."""
    # Strip markdown fences if present
    text = text.strip()
    fenced = re.sub(r"^```(?:json)?\s*", "", text, flags=re.IGNORECASE)
    fenced = re.sub(r"\s*```$", "", fenced).strip()
    if fenced != text:
        text = fenced

    start = text.find("{")
    if start == -1:
        raise ValueError("No JSON object found in response")
    # Walk forward finding the matching closing brace
    depth = 0
    for i, ch in enumerate(text[start:], start):
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return text[start : i + 1]
    raise ValueError("Unmatched braces — JSON object not closed")


def _validate_json(text: str) -> str:
    """Parse, then re-serialise to get clean JSON. Raises on failure."""
    candidate = _extract_json_str(text)
    json.loads(candidate)          # raises JSONDecodeError if invalid
    return candidate


# ── Core LLM caller ──────────────────────────────────────────────────────────

def _call_model(
    model: str,
    messages: list,
    temperature: float,
    max_tokens: int,
    json_mode: bool,
) -> str:
    """
    Call one OpenRouter model. Returns response text.
    Raises on any failure (HTTP error, timeout, bad JSON).
    """
    payload: dict = {
        "model": model,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
    }

    # Attempt 1: with response_format (not all models honour it)
    # Attempt 2: without it (system-prompt-only JSON enforcement)
    attempts = [True, False] if json_mode else [False]

    last_err: Exception = RuntimeError("unknown")
    for use_format in attempts:
        if use_format:
            payload["response_format"] = {"type": "json_object"}
        else:
            payload.pop("response_format", None)

        resp = requests.post(
            OPENROUTER_URL,
            headers={**_HEADERS, "Authorization": f"Bearer {OPENROUTER_API_KEY}"},
            json=payload,
            timeout=_HTTP_TIMEOUT,
        )

        # Some models return 400 when they don't support response_format
        if resp.status_code == 400 and use_format:
            last_err = ValueError(f"response_format unsupported ({resp.text[:120]})")
            continue

        resp.raise_for_status()
        data = resp.json()

        # OpenRouter may return an error payload with status 200
        if "error" in data:
            raise ValueError(f"OpenRouter error: {data['error']}")

        content = data["choices"][0]["message"].get("content")
        if content is None:
            raise ValueError("Model returned null content")

        if json_mode:
            content = _validate_json(content)   # raises if not valid JSON

        return content

    raise last_err


# ── Public API ────────────────────────────────────────────────────────────────

def call_llm(
    prompt: str,
    model: Optional[str] = None,
    temperature: float = 0.7,
    max_output_tokens: int = 2048,
    json_mode: bool = False,
) -> str:
    """
    Call the LLM with automatic model fallback.

    Tries each model in _MODEL_CHAIN in order (inserting `model` at front
    if explicitly specified). Raises RuntimeError only when every model
    in the chain has failed.

    json_mode=True:
      • Sets a strict JSON-only system instruction
      • Requests response_format=json_object (falls back gracefully)
      • Validates and returns only the JSON object from the response
    """
    if not OPENROUTER_API_KEY:
        raise ValueError("OPENROUTER_API_KEY environment variable is not set")

    # Build deduplicated model list, explicit model first
    chain = _MODEL_CHAIN.copy()
    if model and model not in chain:
        chain.insert(0, model)
    elif model:
        chain.insert(0, chain.pop(chain.index(model)))

    system_msg = (
        "You are a technical assistant. Return ONLY a valid JSON object — "
        "no markdown fences, no explanations, no text outside the JSON."
        if json_mode
        else "Be precise and factual. Provide concise, helpful insights."
    )

    messages = [
        {"role": "system", "content": system_msg},
        {"role": "user", "content": prompt},
    ]

    errors: list = []
    for model_name in chain:
        try:
            text = _call_model(
                model=model_name,
                messages=messages,
                temperature=temperature,
                max_tokens=max_output_tokens,
                json_mode=json_mode,
            )
            if len(errors) > 0:
                print(f"[LLM] Success on fallback model: {model_name} "
                      f"(after {len(errors)} failure(s))")
            else:
                print(f"[LLM] Success: {model_name}")
            return text

        except requests.exceptions.Timeout:
            err = f"{model_name}: request timed out after {_HTTP_TIMEOUT}s"
        except requests.exceptions.HTTPError as e:
            err = f"{model_name}: HTTP {e.response.status_code}"
        except Exception as e:
            err = f"{model_name}: {e}"

        print(f"[LLM] Failed — {err}")
        errors.append(err)
        # Brief pause before trying the next model to avoid hammering the API
        time.sleep(1)

    raise RuntimeError(
        f"All {len(chain)} models failed.\n" + "\n".join(f"  • {e}" for e in errors)
    )
