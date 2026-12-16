from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import me, movies
from app.services.tmdb import TMDBService
from app.routers import me, movies, recommend
from app.services.gemini import GeminiService

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.tmdb = TMDBService(settings.tmdb_token)
    yield
    await app.state.tmdb.aclose()


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.tmdb = TMDBService(settings.tmdb_token)
    app.state.gemini = GeminiService(settings.gemini_api_key, settings.models_list)
    yield
    await app.state.tmdb.aclose()


app = FastAPI(title="Netflix GPT API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins_list,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
    expose_headers=["Retry-After"],
)

app.include_router(movies.router)
app.include_router(me.router)
app.include_router(recommend.router)


@app.get("/health")
def health():
    return {"status": "ok"}
