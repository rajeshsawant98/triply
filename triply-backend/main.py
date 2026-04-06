import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import planner, trips, wallet, pois

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s — %(message)s",
)

app = FastAPI(
    title="Triply API",
    version="0.1.0",
    docs_url="/docs" if settings.debug else None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(planner.router, tags=["planner"])
app.include_router(trips.router, prefix="/trips", tags=["trips"])
app.include_router(wallet.router, prefix="/wallet", tags=["wallet"])
app.include_router(pois.router, prefix="/pois", tags=["pois"])


@app.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok"}
