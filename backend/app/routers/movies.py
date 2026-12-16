from typing import Literal
from fastapi import APIRouter, Depends, Path, Query
from app.services.tmdb import TMDBService
from app.ratelimit import limit_api
from app.deps import get_tmdb

router = APIRouter(
    prefix="/api",
    tags=["movies"],
    dependencies=[Depends(limit_api)],
)


Category = Literal["now_playing", "popular", "top_rated", "upcoming"]


@router.get("/lists/{category}")
async def list_movies(category: Category, tmdb: TMDBService = Depends(get_tmdb)):
    return await tmdb.list_movies(category)


@router.get("/movies/{movie_id}")
async def movie_details(
    movie_id: int = Path(ge=1), tmdb: TMDBService = Depends(get_tmdb)
):
    return await tmdb.movie_details(movie_id)


@router.get("/search")
async def search_movies(
    q: str = Query(min_length=1, max_length=100),
    tmdb: TMDBService = Depends(get_tmdb),
):
    return await tmdb.search_movies(q)
