import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from app.config import get_settings
from app.routers import me, movies, recommend
from app.services.gemini import GeminiService
from app.services.tmdb import TMDBService

settings = get_settings()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.tmdb = TMDBService(settings.tmdb_token)
    app.state.gemini = GeminiService(settings.gemini_api_key, settings.models_list)
    yield
    await app.state.tmdb.aclose()


docs_enabled = not settings.is_production

app = FastAPI(
    title="Netflix GPT API",
    version="0.1.0",
    lifespan=lifespan,
    docs_url="/docs" if docs_enabled else None,
    redoc_url="/redoc" if docs_enabled else None,
    openapi_url="/openapi.json" if docs_enabled else None,
)

# the last middleware added is the outermost, so CORS wraps everything
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins_list,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
    expose_headers=["Retry-After"],
)

app.include_router(movies.router)
app.include_router(recommend.router)
app.include_router(me.router)


@app.get("/health")
def health():
    return {"status": "ok"}