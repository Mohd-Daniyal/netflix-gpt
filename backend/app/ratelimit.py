import time
from collections import defaultdict, deque

from fastapi import Depends, HTTPException

from app.auth import CurrentUser, get_current_user
from app.config import get_settings


class RateLimiter:
    """Sliding-window limiter kept in memory. Not shared between processes."""

    def __init__(self, max_requests: int, window_seconds: int) -> None:
        self.max_requests = max_requests
        self.window = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._calls = 0

    def check(self, key: str) -> None:
        now = time.monotonic()

        self._calls += 1
        if self._calls % 1000 == 0:
            self._sweep(now)

        hits = self._hits[key]
        while hits and now - hits[0] >= self.window:
            hits.popleft()  # forget requests that left the window

        if len(hits) >= self.max_requests:
            retry_after = int(self.window - (now - hits[0])) + 1
            raise HTTPException(
                status_code=429,
                detail="Too many requests. Please slow down and try again shortly.",
                headers={"Retry-After": str(retry_after)},
            )
        hits.append(now)

    def _sweep(self, now: float) -> None:
        # drop users who haven't called recently, so memory doesn't grow forever
        stale = [
            key
            for key, hits in self._hits.items()
            if not hits or now - hits[-1] >= self.window
        ]
        for key in stale:
            del self._hits[key]


settings = get_settings()

_api = RateLimiter(settings.api_per_minute, 60)
_recommend_minute = RateLimiter(settings.recommend_per_minute, 60)
_recommend_day = RateLimiter(settings.recommend_per_day, 86_400)
_recommend_global = RateLimiter(settings.recommend_global_per_minute, 60)


async def limit_api(user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
    _api.check(user.uid)
    return user


async def limit_recommend(user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
    # per-user checks come first, so a blocked user's requests never use up the shared quota
    _recommend_minute.check(user.uid)
    _recommend_day.check(user.uid)
    _recommend_global.check("all-users")
    return user
