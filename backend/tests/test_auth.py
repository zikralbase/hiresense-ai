"""
Auth tests — register, login, protected route.

These run against an in-memory SQLite database so they don't
need Docker or Postgres running.
"""

import pytest
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker

from app.main import app
from app.core.db import async_session_factory
from app.models.base import Base

# Test database — SQLite in memory
TEST_DB = "sqlite+aiosqlite:///:memory:"
test_engine = create_async_engine(TEST_DB)
TestSession = async_sessionmaker(test_engine, expire_on_commit=False)


@pytest.fixture(autouse=True)
async def setup_db():
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest.fixture
async def client():
    app.dependency_overrides[async_session_factory] = lambda: TestSession
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.mark.asyncio
async def test_register_and_login(client):
    # Register
    r = await client.post("/auth/register", json={
        "email": "test@example.com",
        "password": "password123",
        "role": "candidate",
    })
    assert r.status_code == 201
    assert "access_token" in r.json()

    # Login
    r = await client.post("/auth/login", json={
        "email": "test@example.com",
        "password": "password123",
    })
    assert r.status_code == 200
    token = r.json()["access_token"]

    # Protected route
    r = await client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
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