from collections.abc import AsyncIterator

import anthropic

from app.core.config import settings


class ClaudeClient:
    def __init__(self) -> None:
        self._client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)

    async def complete(self, system: str, user: str) -> str:
        message = await self._client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=16000,
            system=system,
            messages=[{"role": "user", "content": user}],
        )
        return message.content[0].text  # type: ignore[union-attr]

    async def stream(self, system: str, user: str) -> AsyncIterator[str]:
        async with self._client.messages.stream(
            model="claude-sonnet-4-6",
            max_tokens=16000,
            system=system,
            messages=[{"role": "user", "content": user}],
        ) as stream:
            async for text in stream.text_stream:
                yield text
