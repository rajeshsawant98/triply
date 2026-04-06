import pytest
from unittest.mock import patch

from app.services.llm.factory import get_llm_client
from app.services.llm.base import LLMClient


def test_get_llm_client_returns_claude_by_default():
    with patch("app.core.config.settings") as mock_settings:
        mock_settings.llm_provider = "claude"
        mock_settings.anthropic_api_key = "test-key"
        from app.services.llm.claude import ClaudeClient
        with patch.object(ClaudeClient, "__init__", return_value=None):
            client = get_llm_client()
            assert isinstance(client, LLMClient)


def test_get_llm_client_raises_on_unknown_provider():
    with patch("app.services.llm.factory.settings") as mock_settings:
        mock_settings.llm_provider = "unknown-provider"
        with pytest.raises(ValueError, match="Unknown LLM_PROVIDER"):
            get_llm_client()
