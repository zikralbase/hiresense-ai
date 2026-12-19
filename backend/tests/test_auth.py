"""
Auth tests — register, login, protected route.

Uses an in-memory SQLite database so tests don't need PostgreSQL.
"""

import pytest
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker

import app.core.deps as deps_module
   
import app.core.db as db_module
from app.main import app
from app.models.base import Base

TEST_DB = "sqlite+aiosqlite:///:memory:"
test_engine = create_async_engine(TEST_DB)
TestSession = async_sessionmaker(test_engine, expire_on_commit=False)


@pytest.fixture(autouse=True)
async def setup_db(monkeypatch):
    # Point the app's DB session factory at the test database
    monkeypatch.setattr(db_module, "async_session_factory", TestSession)

    # Also patch the imported references in routers that do `from app.core.db import async_session_factory`
    import app.routers.auth as auth_router
    import app.routers.companies as companies_router
    import app.routers.jobs as jobs_router
    import app.routers.resumes as resumes_router

    monkeypatch.setattr(auth_router, "async_session_factory", TestSession)
    monkeypatch.setattr(companies_router, "async_session_factory", TestSession)
    monkeypatch.setattr(jobs_router, "async_session_factory", TestSession)
    monkeypatch.setattr(resumes_router, "async_session_factory", TestSession)
    monkeypatch.setattr(deps_module, "async_session_factory", TestSession)

    # Create all tables on the test DB
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    # Drop all tables after each test
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest.fixture
async def client():
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as c:
        yield c


@pytest.mark.asyncio
async def test_register_and_login(client):
    r = await client.post("/auth/register", json={
        "email": "test@example.com",
        "password": "password123",
        "role": "candidate",
    })
    assert r.status_code == 201, r.text
    assert "access_token" in r.json()

    r = await client.post("/auth/login", json={
        "email": "test@example.com",
        "password": "password123",
    })
    assert r.status_code == 200, r.text
    token = r.json()["access_token"]

    r = await client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200, r.text
    assert r.json()["email"] == "test@example.com"


@pytest.mark.asyncio
async def test_duplicate_email_rejected(client):
    await client.post("/auth/register", json={
        "email": "dup@example.com",
        "password": "password123",
        "role": "candidate",
    })
    r = await client.post("/auth/register", json={
        "email": "dup@example.com",
        "password": "password123",
        "role": "candidate",
    })
    assert r.status_code == 409