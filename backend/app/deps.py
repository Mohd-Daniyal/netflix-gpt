from fastapi import Request

from app.services.gemini import GeminiService
from app.services.tmdb import TMDBService


def get_tmdb(request: Request) -> TMDBService:
    return request.app.state.tmdb


def get_gemini(request: Request) -> GeminiService:
    return request.app.state.gemini
