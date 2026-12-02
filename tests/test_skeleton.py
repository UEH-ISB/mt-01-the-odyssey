"""Task BE-01 — skeleton: every API.md endpoint exists; role dependency reads X-Role.

One case per row of the Role matrix (docs/systems/API.md section 3):
allowed role → 501 NOT_IMPLEMENTED · other role → 403 FORBIDDEN_ROLE · no X-Role → 401 UNAUTHENTICATED.
"""

import pytest

WEIGHTS = {"ploWeights": [{"plo": "PLO1", "weight": 1}]}
ANSWERS = {"answers": [{"questionId": "q1", "optionIndex": 0}]}

# (API.md #, method, path, allowed role, other role, JSON body)
ENDPOINTS = [
    (2, "POST", "/api/v1/courses", "lecturer", "student", None),
    (3, "GET", "/api/v1/courses/c1/questions", "lecturer", "student", None),
    (4, "PATCH", "/api/v1/questions/q1", "lecturer", "student", WEIGHTS),
    (5, "POST", "/api/v1/questions/q1/approve", "lecturer", "student", None),
    (6, "GET", "/api/v1/sessions/s1/assignment", "student", "lecturer", None),
    (7, "POST", "/api/v1/assignments/a1/submit", "student", "lecturer", ANSWERS),
    (8, "GET", "/api/v1/me/results", "student", "lecturer", None),
    (9, "GET", "/api/v1/me/recommendations", "student", "lecturer", None),
    (10, "POST", "/api/v1/me/assignments/next", "student", "lecturer", None),
    (11, "GET", "/api/v1/courses/c1/results", "lecturer", "student", None),
    (12, "GET", "/api/v1/courses", "lecturer", "student", None),
    (14, "GET", "/api/v1/me/sessions", "student", "lecturer", None),
]
IDS = [f"#{e[0]} {e[1]} {e[2]}" for e in ENDPOINTS]


@pytest.mark.parametrize(("num", "method", "path", "allowed", "other", "body"), ENDPOINTS, ids=IDS)
async def test_allowed_role_gets_501(client, num, method, path, allowed, other, body):
    r = await client.request(method, path, headers={"X-Role": allowed}, json=body)
    assert r.status_code == 501
    assert r.json() == {"detail": "Not implemented", "code": "NOT_IMPLEMENTED"}


@pytest.mark.parametrize(("num", "method", "path", "allowed", "other", "body"), ENDPOINTS, ids=IDS)
async def test_other_role_gets_403(client, num, method, path, allowed, other, body):
    r = await client.request(method, path, headers={"X-Role": other}, json=body)
    assert r.status_code == 403
    assert r.json()["code"] == "FORBIDDEN_ROLE"


@pytest.mark.parametrize(("num", "method", "path", "allowed", "other", "body"), ENDPOINTS, ids=IDS)
async def test_missing_role_gets_401(client, num, method, path, allowed, other, body):
    r = await client.request(method, path, json=body)
    assert r.status_code == 401
    assert r.json()["code"] == "UNAUTHENTICATED"


async def test_unknown_role_gets_403(client):
    r = await client.post("/api/v1/questions/q1/approve", headers={"X-Role": "admin"})
    assert r.status_code == 403


async def test_student_approve_is_403_even_with_bad_body(client):
    """Role check runs before the handler — a student never reaches validation or the service."""
    r = await client.patch("/api/v1/questions/q1", headers={"X-Role": "student"}, json={"wrong": True})
    assert r.status_code == 403


async def test_login_is_public_and_501(client):
    r = await client.post("/api/v1/auth/login", json={"username": "u", "password": "p"})
    assert r.status_code == 501


async def test_openapi_lists_every_api_md_route(client):
    paths = (await client.get("/openapi.json")).json()["paths"]
    mt01 = {p for p in paths if p.startswith("/api/v1/") and p not in ("/api/v1/chat", "/api/v1/status")}
    assert len(mt01) == 12  # 13 endpoints in API.md; GET and POST /courses share one path
