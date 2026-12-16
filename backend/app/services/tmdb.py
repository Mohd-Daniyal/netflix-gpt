import asyncio
import logging
from typing import Any

import httpx
from cachetools import TTLCache
from fastapi import HTTPException

logger = logging.getLogger(__name__)

TMDB_BASE_URL = "https://api.themoviedb.org/3"

CATEGORY_PATHS = {
    "now_playing": "/movie/now_playing",
    "popular": "/movie/popular",
    "top_rated": "/movie/top_rated",
    "upcoming": "/movie/upcoming",
}


class TMDBService:
    def __init__(self, token: str) -> None:
        self._client = httpx.AsyncClient(
            base_url=TMDB_BASE_URL,
            headers={
                "Authorization": f"Bearer {token}",
                "accept": "application/json",
            },
            timeout=httpx.Timeout(10.0, connect=5.0),
        )
        self._semaphore = asyncio.Semaphore(4)  # at most 4 TMDB requests at a time
        self._list_cache: TTLCache = TTLCache(maxsize=32, ttl=600)  # 10 min
        self._detail_cache: TTLCache = TTLCache(maxsize=512, ttl=3600)  # 1 hour
        self._search_cache: TTLCache = TTLCache(maxsize=512, ttl=600)  # 10 min

    async def aclose(self) -> None:
        await self._client.aclose()

    async def _get(
        self, path: str, params: dict[str, Any] | None = None
    ) -> dict[str, Any]:
        last_exc: Exception | None = None

        for attempt in range(3):
            try:
                async with self._semaphore:
                    response = await self._client.get(path, params=params)
                break
            except httpx.TransportError as exc:  # connect error, reset, timeout
                last_exc = exc
                logger.warning(
                    "TMDB %s failed (attempt %d): %r", path, attempt + 1, exc
                )
                await asyncio.sleep(0.3 * (attempt + 1))
        else:
            status = 504 if isinstance(last_exc, httpx.TimeoutException) else 502
            raise HTTPException(
                status_code=status, detail="Could not reach TMDB"
            ) from last_exc

        if response.status_code == 404:
            raise HTTPException(status_code=404, detail="Not found")
        if response.status_code >= 400:
            logger.error("TMDB returned %s for %s", response.status_code, path)
            raise HTTPException(status_code=502, detail="TMDB returned an error")

        return response.json()

    async def list_movies(self, category: str) -> dict[str, Any]:
        cached = self._list_cache.get(category)
        if cached is not None:
            return cached

        data = await self._get(
            CATEGORY_PATHS[category], {"language": "en-US", "page": 1}
        )
        result = {"results": data.get("results", [])}
        self._list_cache[category] = result
        return result

    async def movie_details(self, movie_id: int) -> dict[str, Any]:
        cached = self._detail_cache.get(movie_id)
        if cached is not None:
            return cached

        data = await self._get(
            f"/movie/{movie_id}",
            {"append_to_response": "videos,credits", "language": "en-US"},
        )
        credits = data.get("credits") or {}
        data["credits"] = {"cast": (credits.get("cast") or [])[:10]}

        self._detail_cache[movie_id] = data
        return data

    async def search_movies(self, query: str) -> dict[str, Any]:
        key = query.strip().lower()
        cached = self._search_cache.get(key)
        if cached is not None:
            return cached

        data = await self._get(
            "/search/movie",
            {
                "query": query.strip(),
                "include_adult": "false",
                "language": "en-US",
                "page": 1,
            },
        )
        result = {"results": data.get("results", [])}
        self._search_cache[key] = result
        return result
