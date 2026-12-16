from fastapi import APIRouter, Depends

from app.auth import CurrentUser, get_current_user

router = APIRouter(prefix="/api", tags=["auth"])


@router.get("/me")
def me(user: CurrentUser = Depends(get_current_user)):
    return user