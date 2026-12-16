from typing import Any

from pydantic import BaseModel, Field, field_validator


class RecommendRequest(BaseModel):
    query: str = Field(min_length=1, max_length=150)

    @field_validator("query")
    @classmethod
    def clean_query(cls, value: str) -> str:
        value = value.replace('"""', "")      # can't close our delimiter early
        value = " ".join(value.split())       # collapse newlines and extra spaces
        if not value:
            raise ValueError("Query must not be empty")
        return value


class RecommendedItem(BaseModel):
    name: str
    movies: list[dict[str, Any]]


class RecommendResponse(BaseModel):
    items: list[RecommendedItem]