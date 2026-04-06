from collections.abc import AsyncIterator
from typing import Protocol, runtime_checkable


@runtime_checkable
class LLMClient(Protocol):
    async def complete(self, system: str, user: str) -> str: ...
    async def stream(self, system: str, user: str) -> AsyncIterator[str]: ...
