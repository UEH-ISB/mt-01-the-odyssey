"""API.md #1 — skeleton, returns 501."""

from fastapi import APIRouter

from src.api.errors import not_implemented
from src.api.schemas import LoginRequest, LoginResult

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=LoginResult)
async def login(body: LoginRequest) -> LoginResult:
    """#1 — public."""
    raise not_implemented()
