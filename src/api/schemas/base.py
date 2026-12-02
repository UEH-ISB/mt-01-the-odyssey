"""Shared types for the MT-01 API contract (docs/systems/API.md)."""

from typing import Literal

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

Role = Literal["student", "lecturer"]  # "admin" — later (SPEC #13)
QuestionStatus = Literal["PENDING", "APPROVED"]


class CamelModel(BaseModel):
    """Python fields in snake_case, JSON in camelCase — matches src/lib/api.ts."""

    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class ErrorResponse(CamelModel):
    """The one error format for every error response (API.md section 1)."""

    detail: str
    code: str
