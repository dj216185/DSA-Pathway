"""
LLM Service using Google Gemini API (google-genai SDK)
"""
import os
from typing import Optional

from google import genai
from google.genai import types

GEMINI_API_KEY = os.getenv("GOOGLE_API_KEY")
DEFAULT_GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")

client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None


def call_llm(
    prompt: str,
    model: Optional[str] = None,
    temperature: float = 0.7,
    max_output_tokens: int = 2048,
    json_mode: bool = False,
) -> str:
    """Call Google Gemini and return text. Pass json_mode=True to guarantee JSON output."""
    if not GEMINI_API_KEY or not client:
        raise ValueError("GOOGLE_API_KEY not found in environment variables")

    model_name = model or DEFAULT_GEMINI_MODEL

    config_kwargs = dict(
        temperature=temperature,
        max_output_tokens=max_output_tokens,
        system_instruction="Be precise and factual. Provide concise insights.",
    )
    if json_mode:
        config_kwargs["response_mime_type"] = "application/json"

    response = client.models.generate_content(
        model=model_name,
        contents=prompt,
        config=types.GenerateContentConfig(**config_kwargs),
    )

    text = response.text
    if text is None:
        raise ValueError("Gemini returned an empty response (possible safety filter)")
    return text
