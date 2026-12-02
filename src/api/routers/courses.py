"""API.md #2, #3, #11, #12 — skeleton, returns 501 after the role check."""

from fastapi import APIRouter, Depends

from src.api.deps import LECTURER
from src.api.errors import not_implemented
from src.api.schemas import ClassResult, Course, Question, UploadCourseResult

router = APIRouter(prefix="/courses", tags=["courses"])


@router.post("", response_model=UploadCourseResult, status_code=201, dependencies=[Depends(LECTURER)])
async def upload_course() -> UploadCourseResult:
    """#2 — lecturer. Multipart files (syllabus, content) not declared yet: needs python-multipart (BE-11)."""
    raise not_implemented()


@router.get("", response_model=list[Course], dependencies=[Depends(LECTURER)])
async def list_my_courses() -> list[Course]:
    """#12 (later) — lecturer, own courses only."""
    raise not_implemented()


@router.get("/{course_id}/questions", response_model=list[Question], dependencies=[Depends(LECTURER)])
async def list_questions(course_id: str) -> list[Question]:
    """#3 — lecturer who owns the course."""
    raise not_implemented()


@router.get("/{course_id}/results", response_model=list[ClassResult], dependencies=[Depends(LECTURER)])
async def class_results(course_id: str) -> list[ClassResult]:
    """#11 (later) — lecturer, own class only."""
    raise not_implemented()
