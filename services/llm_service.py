"""
LLM Service using Google Gemini API (google-genai SDK)
"""
import os
from typing import Optional

from google import genai
from google.genai import types

GEMINI_API_KEY = os.getenv("GOOGLE_API_KEY")
DEFAULT_GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")

# HTTP timeout (seconds) — prevents workers hanging on slow LLM responses.
# Must be lower than gunicorn --timeout (300s) so Python can log the error
# before gunicorn sends SIGKILL.
_HTTP_TIMEOUT = int(os.getenv("GEMINI_HTTP_TIMEOUT", "90"))

client = (
    genai.Client(
        api_key=GEMINI_API_KEY,
        http_options={"timeout": _HTTP_TIMEOUT},
    )
    if GEMINI_API_KEY
    else None
)


def call_llm(
    prompt: str,
    model: Optional[str] = None,
    temperature: float = 0.7,
    max_output_tokens: int = 2048,
    json_mode: bool = False,
) -> str:
    """
    Call Google Gemini and return the response text.

    json_mode=True sets response_mime_type='application/json' so the API
    itself guarantees valid JSON output — no markdown fences, no prose.
    The system_instruction is also neutralised for JSON calls so it does
    not prompt the model into conversational responses.
    """
    if not GEMINI_API_KEY or not client:
        raise ValueError("GOOGLE_API_KEY not found in environment variables")

    model_name = model or DEFAULT_GEMINI_MODEL

    if json_mode:
        # Neutral instruction — don't say "provide insights" which nudges prose
        system_instruction = "You are a technical assistant. Output only what is requested."
        config = types.GenerateContentConfig(
            temperature=temperature,
            max_output_tokens=max_output_tokens,
            system_instruction=system_instruction,
            response_mime_type="application/json",
        )
    else:
        config = types.GenerateContentConfig(
            temperature=temperature,
            max_output_tokens=max_output_tokens,
            system_instruction="Be precise and factual. Provide concise insights.",
        )

    response = client.models.generate_content(
        model=model_name,
        contents=prompt,
        config=config,
    )

    text = response.text
    if text is None:
        raise ValueError("Gemini returned an empty response (possible safety filter or quota)")
    return text
