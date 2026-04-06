"""POI service — Google Places API retrieval, geo-filtering, caching."""
import hashlib
import json

import httpx
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.cache import cache_get, cache_set
from app.core.config import settings

PLACES_BASE_URL = "https://maps.googleapis.com/maps/api/place"
POI_CACHE_TTL = 60 * 60 * 24  # 24 hours

CATEGORY_TYPE_MAP = {
    "restaurant": "restaurant",
    "cafe": "cafe",
    "museum": "museum",
    "park": "park",
    "shopping": "shopping_mall",
    "bar": "bar",
    "landmark": "tourist_attraction",
    "entertainment": "amusement_park",
}


def _cache_key(destination: str, category: str | None, limit: int) -> str:
    raw = f"{destination}:{category}:{limit}"
    return f"pois:{hashlib.md5(raw.encode()).hexdigest()}"


async def search_pois(
    destination: str,
    category: str | None,
    limit: int,
    db: AsyncSession,
) -> list[dict]:
    cache_key = _cache_key(destination, category, limit)
    cached = await cache_get(cache_key)
    if cached is not None:
        return cached  # type: ignore[return-value]

    pois = await _fetch_from_google_places(destination, category, limit)
    await cache_set(cache_key, pois, ttl_seconds=POI_CACHE_TTL)
    return pois


async def _fetch_from_google_places(
    destination: str,
    category: str | None,
    limit: int,
) -> list[dict]:
    place_type = CATEGORY_TYPE_MAP.get(category or "", "tourist_attraction")

    async with httpx.AsyncClient() as client:
        # Step 1: geocode destination to get lat/lng
        geocode_resp = await client.get(
            f"{PLACES_BASE_URL}/textsearch/json",
            params={
                "query": f"tourist attractions in {destination}",
                "type": place_type,
                "key": settings.google_places_api_key,
            },
            timeout=10.0,
        )
        geocode_resp.raise_for_status()
        data = geocode_resp.json()

    results = data.get("results", [])[:limit]
    return [_normalize_place(r) for r in results]


def _normalize_place(place: dict) -> dict:
    geometry = place.get("geometry", {}).get("location", {})
    return {
        "placeId": place.get("place_id", ""),
        "name": place.get("name", ""),
        "category": place.get("types", [""])[0],
        "address": place.get("formatted_address", place.get("vicinity", "")),
        "lat": geometry.get("lat", 0),
        "lng": geometry.get("lng", 0),
        "rating": place.get("rating"),
        "priceLevel": place.get("price_level"),
        "openingHours": place.get("opening_hours"),
        "googleMapsUrl": f"https://maps.google.com/?place_id={place.get('place_id', '')}",
    }
