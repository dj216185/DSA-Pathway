"""
LLM Service using Google Gemini API (google-genai SDK)
"""
import os
from typing import Optional

from google import genai
from google.genai import types

GEMINI_API_KEY = os.getenv("GOOGLE_API_KEY")
DEFAULT_GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.1-flash-lite")

client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None


def call_llm(prompt: str, model: Optional[str] = None, temperature: float = 0.7, max_output_tokens: int = 2048) -> str:
    """
    Call Google Gemini API and return text response.

    Args:
        prompt: The user query/prompt
        model: Optional model name (defaults to GEMINI_MODEL env var or "gemini-2.0-flash")
        temperature: Controls randomness of the response

    Returns:
        str: The AI-generated response text
    """
    if not GEMINI_API_KEY or not client:
        raise ValueError("GOOGLE_API_KEY not found in environment variables")

    model_name = model or DEFAULT_GEMINI_MODEL

    response = client.models.generate_content(
        model=model_name,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=temperature,
            max_output_tokens=max_output_tokens,
            system_instruction="Be precise and factual. Provide concise insights.",
        ),
    )
    return response.text
