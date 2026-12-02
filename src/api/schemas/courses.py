"""Course and question schemas — API.md #2, #3, #4, #5, #12.

#2 upload is multipart (UploadFile), so its input has no Pydantic class here.
"""

from pydantic import Field

from src.api.schemas.base import CamelModel, QuestionStatus


class Course(CamelModel):
    id: str
    title: str


class UploadCourseResult(CamelModel):
    course_id: str
    question_count: int = Field(..., ge=0)  # new questions start as PENDING (de-bai.md:54)


class PloWeight(CamelModel):
    plo: str = Field(..., min_length=1)
    weight: float = Field(..., ge=0, le=1)  # must weights sum to 1? — open (de-bai.md:110)


class Question(CamelModel):
    id: str
    course_id: str
    text: str
    options: list[str]
    plo_weights: list[PloWeight] = Field(..., min_length=1)
    status: QuestionStatus


class UpdateWeightRequest(CamelModel):
    plo_weights: list[PloWeight] = Field(..., min_length=1)
