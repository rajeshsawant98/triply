from app.core.config import settings
from app.services.llm.base import LLMClient


def get_llm_client() -> LLMClient:
    provider = settings.llm_provider.lower()

    if provider == "claude":
        from app.services.llm.claude import ClaudeClient
        return ClaudeClient()
    elif provider == "gemini":
        from app.services.llm.gemini import GeminiClient
        return GeminiClient()
    elif provider == "openai":
        from app.services.llm.openai import OpenAIClient
        return OpenAIClient()
    else:
        raise ValueError(
            f"Unknown LLM_PROVIDER: '{provider}'. Must be claude, gemini, or openai."
        )
