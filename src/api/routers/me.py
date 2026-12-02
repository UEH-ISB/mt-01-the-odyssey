"""API.md #8, #9, #10, #14 — skeleton, returns 501 after the role check."""

from fastapi import APIRouter, Depends

from src.api.deps import STUDENT
from src.api.errors import not_implemented
from src.api.schemas import Assignment, PloResult, Recommendation, Session

router = APIRouter(prefix="/me", tags=["me"], dependencies=[Depends(STUDENT)])


@router.get("/results", response_model=list[PloResult])
async def my_results() -> list[PloResult]:
    """#8 — student, own results only."""
    raise not_implemented()


@router.get("/recommendations", response_model=list[Recommendation])
async def my_recommendations() -> list[Recommendation]:
    """#9 — student, own only."""
    raise not_implemented()


@router.post("/assignments/next", response_model=Assignment, status_code=201)
async def next_assignment() -> Assignment:
    """#10 — student; approved questions focused on missing PLOs."""
    raise not_implemented()


@router.get("/sessions", response_model=list[Session])
async def my_sessions() -> list[Session]:
    """#14 (later) — student, own sessions only."""
    raise not_implemented()
