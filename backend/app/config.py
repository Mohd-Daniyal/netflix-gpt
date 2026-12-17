from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    tmdb_token: str
    gemini_api_key: str
    firebase_project_id: str
    gemini_models: str = "gemini-3.5-flash-lite"
    allowed_origins: str = "http://localhost:3000"
    recommend_per_minute: int = 10
    recommend_per_day: int = 100
    recommend_global_per_minute: int = 30
    api_per_minute: int = 120
    environment: str = "development"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def origins_list(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]
    
    @property
    def models_list(self) -> list[str]:
        return [m.strip() for m in self.gemini_models.split(",") if m.strip()]
    
    @property
    def is_production(self) -> bool:
        return self.environment.lower() == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()