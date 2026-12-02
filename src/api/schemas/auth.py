"""Auth schemas — API.md #1."""

from pydantic import Field

from src.api.schemas.base import CamelModel, Role


class User(CamelModel):
    id: str
    name: str
    role: Role


class LoginRequest(CamelModel):
    username: str = Field(..., min_length=1, max_length=100)
    password: str = Field(..., min_length=1, max_length=200)


class LoginResult(CamelModel):
    token: str
    user: User
