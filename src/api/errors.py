"""One error format for every error response: {"detail": "...", "code": "..."} (docs/systems/API.md)."""

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from src.api.schemas.base import ErrorResponse


class ApiError(Exception):
    """An HTTP error with a stable machine-readable code."""

    def __init__(self, status_code: int, detail: str, code: str) -> None:
        super().__init__(detail)
        self.status_code = status_code
        self.detail = detail
        self.code = code


def not_implemented() -> ApiError:
    """Skeleton placeholder — replaced task by task (docs/systems/tasks.json)."""
    return ApiError(501, "Not implemented", "NOT_IMPLEMENTED")


async def api_error_handler(request: Request, exc: Exception) -> JSONResponse:
    if not isinstance(exc, ApiError):  # registered for ApiError only; keeps the signature FastAPI expects
        raise exc
    body = ErrorResponse(detail=exc.detail, code=exc.code)
    return JSONResponse(status_code=exc.status_code, content=body.model_dump(by_alias=True))


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(ApiError, api_error_handler)
