"""
HireSense AI — FastAPI application entry point.

This file now only:
  - creates the FastAPI app
  - registers the lifespan (startup/shutdown)
  - includes routers

Route logic lives in app/routers/.
DB logic lives in app/core/db.py.
"""
from app.routers import auth, companies, jobs, resumes, search, interviews
from app.routers import auth, companies, jobs, resumes, search
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from fastapi import FastAPI
from sqlalchemy import text

from app.core.db import async_session_factory, engine
from app.routers import auth, companies, jobs
from app.routers import auth, companies, jobs, resumes


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Open/close resources on app startup/shutdown."""
    yield
    await engine.dispose()


app = FastAPI(
    title="HireSense AI API",
    description="AI-powered hiring and interview platform",
    version="0.2.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(companies.router)
app.include_router(jobs.router)
app.include_router(resumes.router)
app.include_router(search.router)
app.include_router(interviews.router)


@app.get("/health")
def health_check():
    """Process-level health check — no DB involved."""
    return {"status": "ok", "service": "hiresense-ai", "version": "0.2.0"}


@app.get("/db-health")
async def db_health_check():
    """Verify the database connection is live."""
    async with async_session_factory() as session:
        result = await session.execute(text("SELECT 1"))
        value = result.scalar_one()
    return {"database": "ok", "check": value}