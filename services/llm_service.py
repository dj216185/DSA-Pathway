"""
LLM Service using Perplexity API
"""
import os
import requests
from typing import Optional

PERPLEXITY_API_KEY = os.getenv("PERPLEXITY_API_KEY")
DEFAULT_PERPLEXITY_MODEL = os.getenv("PERPLEXITY_MODEL", "sonar")


class PerplexityResearchAgent:
    def __init__(self, api_key):
        self.api_key = api_key
        self.base_url = "https://api.perplexity.ai"

    def run(self, query: str, model: str = "sonar", max_tokens: int = 800) -> str:
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        data = {
            "model": model,
            "messages": [
                {"role": "system", "content": "Be precise and factual. Provide concise, sourced insights."},
                {"role": "user", "content": query},
            ],
            "max_tokens": max_tokens,
        }
        try:
            response = requests.post(f"{self.base_url}/chat/completions", headers=headers, json=data)
            # Try to parse error details if not OK
            if not response.ok:
                try:
                    err_json = response.json()
                    return f"Error during Perplexity API call: {response.status_code} {err_json}"
                except Exception:
                    response.raise_for_status()

            result = response.json()
            return result['choices'][0]['message']['content']
        except requests.exceptions.RequestException as e:
            return f"Error during Perplexity API call: {e}"


def call_llm(prompt: str, model: Optional[str] = None, temperature: float = 0.7) -> str:
    """
    Call Perplexity API and return text response.
    - Uses Perplexity's chat completions endpoint
    - Defaults to model from settings (e.g., sonar).
    
    Args:
        prompt: The user query/prompt
        model: Optional model name (defaults to PERPLEXITY_MODEL env var or "sonar")
        temperature: Not used with current Perplexity implementation
        
    Returns:
        str: The AI-generated response text
    """
    if not PERPLEXITY_API_KEY:
        raise ValueError("PERPLEXITY_API_KEY not found in environment variables")
    
    agent = PerplexityResearchAgent(api_key=PERPLEXITY_API_KEY)
    model_name = model or DEFAULT_PERPLEXITY_MODEL
    
    # Use larger max_tokens for complex DSA explanations
    max_tokens = 2000
    
    response = agent.run(query=prompt, model=model_name, max_tokens=max_tokens)
    
    # Check if response is an error message
    if response.startswith("Error during Perplexity API call:"):
        raise Exception(response)
    
    return response
