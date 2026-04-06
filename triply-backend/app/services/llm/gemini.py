from collections.abc import AsyncIterator

import google.generativeai as genai

from app.core.config import settings


class GeminiClient:
    def __init__(self) -> None:
        genai.configure(api_key=settings.google_api_key)
        self._model = genai.GenerativeModel("gemini-1.5-pro")

    async def complete(self, system: str, user: str) -> str:
        prompt = f"{system}\n\n{user}"
        response = await self._model.generate_content_async(prompt)
        return response.text

    async def stream(self, system: str, user: str) -> AsyncIterator[str]:
        prompt = f"{system}\n\n{user}"
        async for chunk in await self._model.generate_content_async(
            prompt, stream=True
        ):
            if chunk.text:
                yield chunk.text
