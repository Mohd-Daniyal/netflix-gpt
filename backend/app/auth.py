import logging

import cachecontrol
import requests
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from google.auth import exceptions as google_exceptions
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from pydantic import BaseModel

from app.config import get_settings

logger = logging.getLogger(__name__)

bearer_scheme = HTTPBearer(auto_error=False)

# caches Google's public certificates instead of downloading them on every request
_request = google_requests.Request(
    session=cachecontrol.CacheControl(requests.session())
)


class CurrentUser(BaseModel):
    uid: str
    email: str | None = None


def _unauthorized(detail: str) -> HTTPException:
    return HTTPException(
        status_code=401,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> CurrentUser:
    if credentials is None:
        raise _unauthorized("Missing authorization token")

    project_id = get_settings().firebase_project_id

    try:
        decoded = id_token.verify_firebase_token(
            credentials.credentials, _request, audience=project_id
        )
    except google_exceptions.TransportError as exc:
        logger.error("Could not fetch Google public certificates: %s", exc)
        raise HTTPException(
            status_code=503, detail="Auth service temporarily unavailable"
        ) from exc
    except ValueError as exc:
        # malformed, tampered, expired, or issued for another project
        raise _unauthorized("Invalid or expired token") from exc

    if decoded.get(
        "iss"
    ) != f"https://securetoken.google.com/{project_id}" or not decoded.get("sub"):
        raise _unauthorized("Invalid token")

    return CurrentUser(uid=decoded["sub"], email=decoded.get("email"))
