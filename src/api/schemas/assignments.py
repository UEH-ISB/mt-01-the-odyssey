"""Session and assignment schemas — API.md #6, #7, #10, #14."""

from pydantic import Field

from src.api.schemas.base import CamelModel
from src.api.schemas.courses import Question
from src.api.schemas.results import PloResult


class Session(CamelModel):
    id: str
    title: str


class Assignment(CamelModel):
    id: str
    session_id: str
    # APPROVED questions only (de-bai.md:55, 64); empty list = not enough approved yet (UX Q5)
    questions: list[Question] = Field(..., max_length=10)


class AnswerInput(CamelModel):
    question_id: str
    option_index: int = Field(..., ge=0)


class SubmitRequest(CamelModel):
    answers: list[AnswerInput] = Field(..., min_length=1, max_length=10)


class SubmitResult(CamelModel):
    assignment_id: str
    results: list[PloResult]
