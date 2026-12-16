import asyncio
import logging

from fastapi import APIRouter, Depends

from app.auth import CurrentUser
from app.deps import get_gemini, get_tmdb
from app.schemas import RecommendedItem, RecommendRequest, RecommendResponse
from app.services.gemini import GeminiService
from app.services.tmdb import TMDBService
from app.ratelimit import limit_recommend

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["recommend"])


@router.post("/recommend", response_model=RecommendResponse)
async def recommend(
    body: RecommendRequest,
    user: CurrentUser = Depends(limit_recommend),
    gemini: GeminiService = Depends(get_gemini),
    tmdb: TMDBService = Depends(get_tmdb),
):
    logger.info("recommend uid=%s query_length=%d", user.uid, len(body.query))

    titles = await gemini.recommend_titles(body.query)

    lookups = await asyncio.gather(
        *(tmdb.search_movies(title) for title in titles), return_exceptions=True
    )

    items: list[RecommendedItem] = []
    for title, lookup in zip(titles, lookups):
        if isinstance(lookup, BaseException):
            logger.warning("TMDB lookup failed for %r: %s", title, lookup)
            continue
        movies = [m for m in lookup["results"] if m.get("poster_path")]
        if movies:
            items.append(RecommendedItem(name=title, movies=movies))

    return RecommendResponse(items=items)