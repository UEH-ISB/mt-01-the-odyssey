"""API.md #6, #7 — skeleton, returns 501 after the role check."""

from fastapi import APIRouter, Depends

from src.api.deps import STUDENT
from src.api.errors import not_implemented
from src.api.schemas import Assignment, SubmitRequest, SubmitResult

router = APIRouter(tags=["assignments"])


@router.get("/sessions/{session_id}/assignment", response_model=Assignment, dependencies=[Depends(STUDENT)])
async def get_assignment(session_id: str) -> Assignment:
    """#6 — student; APPROVED questions only, empty list when not enough (UX Q5)."""
    raise not_implemented()


@router.post("/assignments/{assignment_id}/submit", response_model=SubmitResult, dependencies=[Depends(STUDENT)])
async def submit_assignment(assignment_id: str, body: SubmitRequest) -> SubmitResult:
    """#7 — student, own assignment."""
    raise not_implemented()
