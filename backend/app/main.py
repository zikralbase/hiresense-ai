"""
HireSense AI — FastAPI backend entry point.

Defines the FastAPI app, its lifespan (startup/shutdown),
and top-level routes. As the project grows, routes will be
split into routers under app/routers/ and DB logic into
app/core/db.py.
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from sqlalchemy import text
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
# For now, the connection string lives here. In Phase 2 we'll move it into
# environment variables (.env) so it's not hardcoded. For local dev this is
# fine — these are throwaway credentials that only work on your machine.

DATABASE_URL = (
    "postgresql+asyncpg://hiresense:hiresense_dev_password@localhost:5432/hiresense"
)

# The async engine manages a pool of connections to Postgres.
# `echo=True` would log every SQL statement — great for debugging later.
engine = create_async_engine(DATABASE_URL, echo=False)

# A session factory: each request gets its own short-lived session.
async_session_factory = async_sessionmaker(engine, expire_on_commit=False)


# ---------------------------------------------------------------------------
# Lifespan: runs once on startup and once on shutdown
# ---------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Open the DB pool on startup, close it on shutdown."""
    # Startup: nothing special yet — the engine connects lazily.
    yield
    # Shutdown: release all pooled connections cleanly.
    await engine.dispose()


# ---------------------------------------------------------------------------
# App instance
# ---------------------------------------------------------------------------

app = FastAPI(
    title="HireSense AI API",
    description="AI-powered hiring and interview platform",
    version="0.1.0",
    lifespan=lifespan,
    telemetry={"tracing": False, "metrics": False, "logs": False, "operation_spans": False, "auto_configure": False},
)


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.get("/health")
def health_check():
    """Process-level health check — no DB involved."""
    return {"status": "ok", "service": "hiresense-ai", "version": "0.1.0"}


@app.get("/db-health")
async def db_health_check():
    """
    Database health check.

    Runs `SELECT 1` against Postgres. If the DB is unreachable,
    FastAPI returns a 500 automatically with the error details.
    """
    async with async_session_factory() as session:
        result = await session.execute(text("SELECT 1"))
        value = result.scalar_one()

    return {"database": "ok", "check": value}

@app.get("/version")
def version():
    return {"version": "0.1.0", "phase": 1, "name": "HireSense AI"}