"""Role check — runs on the server, in a dependency, before the handler body (de-bai.md:88).

KNOWN SHORTCUT (docs/systems/BACKEND_PLAN.md section 6): the role comes from the X-Role header so the
403 test works today. Anyone can send "X-Role: lecturer" — this is NOT security. Real login replaces it (task BE-15).
"""

from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from typing import Annotated

from fastapi import Header

from src.api.errors import ApiError
from src.api.schemas.base import Role


@dataclass(frozen=True)
class CurrentUser:
    role: str  # no user id yet — "own data only" checks come with real login


def require_role(*allowed: Role) -> Callable[..., Awaitable[CurrentUser]]:
    """Missing X-Role → 401 UNAUTHENTICATED · role not in `allowed` → 403 FORBIDDEN_ROLE."""

    async def dependency(x_role: Annotated[str | None, Header()] = None) -> CurrentUser:
        if x_role is None:
            raise ApiError(401, "Missing X-Role header (placeholder for login)", "UNAUTHENTICATED")
        if x_role not in allowed:
            raise ApiError(403, f"Role '{x_role}' may not call this endpoint", "FORBIDDEN_ROLE")
        return CurrentUser(role=x_role)

    return dependency


LECTURER = require_role("lecturer")
STUDENT = require_role("student")
