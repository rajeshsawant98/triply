from collections.abc import AsyncGenerator

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.services.llm.factory import get_llm_client
from app.services.llm.base import LLMClient


async def db_dep() -> AsyncGenerator[AsyncSession, None]:
    async for session in get_db():
        yield session


def llm_dep() -> LLMClient:
    return get_llm_client()
