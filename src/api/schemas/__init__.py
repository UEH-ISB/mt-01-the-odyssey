"""Pydantic classes for the MT-01 API contract — must match docs/systems/API.md and src/lib/api.ts."""

from src.api.schemas.assignments import AnswerInput, Assignment, Session, SubmitRequest, SubmitResult
from src.api.schemas.auth import LoginRequest, LoginResult, User
from src.api.schemas.base import CamelModel, ErrorResponse, QuestionStatus, Role
from src.api.schemas.courses import Course, PloWeight, Question, UpdateWeightRequest, UploadCourseResult
from src.api.schemas.results import ClassResult, PloResult, Recommendation, Source, TraceItem

__all__ = [
    "AnswerInput",
    "Assignment",
    "CamelModel",
    "ClassResult",
    "Course",
    "ErrorResponse",
    "LoginRequest",
    "LoginResult",
    "PloResult",
    "PloWeight",
    "Question",
    "QuestionStatus",
    "Recommendation",
    "Role",
    "Session",
    "Source",
    "SubmitRequest",
    "SubmitResult",
    "TraceItem",
    "UpdateWeightRequest",
    "UploadCourseResult",
    "User",
]
