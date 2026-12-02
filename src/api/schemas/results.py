"""PLO result and reading-suggestion schemas — API.md #8, #9, #11."""

from pydantic import Field

from src.api.schemas.base import CamelModel


class TraceItem(CamelModel):
    question_id: str
    plo: str
    weight: float = Field(..., ge=0, le=1)
    correct: bool


class PloResult(CamelModel):
    plo: str
    level: float = Field(..., ge=0, le=1)
    missing: bool  # threshold — open (de-bai.md:109)
    trace: list[TraceItem]  # back to each question and weight (de-bai.md:60)


class Source(CamelModel):
    document: str
    section: str  # exact place in course content (de-bai.md:64)


class Recommendation(CamelModel):
    plo: str
    excerpt: str
    source: Source


class ClassResult(CamelModel):
    student_id: str
    results: list[PloResult]
