"""API.md #4, #5 — skeleton, returns 501 after the role check."""

from fastapi import APIRouter, Depends

from src.api.deps import LECTURER
from src.api.errors import not_implemented
from src.api.schemas import Question, UpdateWeightRequest

router = APIRouter(prefix="/questions", tags=["questions"])


@router.patch("/{question_id}", response_model=Question, dependencies=[Depends(LECTURER)])
async def update_weight(question_id: str, body: UpdateWeightRequest) -> Question:
    """#4 — lecturer who owns the course."""
    raise not_implemented()


@router.post("/{question_id}/approve", response_model=Question, dependencies=[Depends(LECTURER)])
async def approve_question(question_id: str) -> Question:
    """#5 — lecturer who owns the course; any other role → 403 (Acceptance demo, de-bai.md:102-103)."""
    raise not_implemented()
