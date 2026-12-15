"""
Semantic search endpoints using pgvector.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select

from app.core.db import async_session_factory
from app.core.deps import get_current_recruiter
from app.models.job import Job
from app.models.resume import Resume
from app.models.user import User
from app.schemas.job import JobRead
from app.schemas.resume import ResumeRead
from app.services.embeddings import embed_text

router = APIRouter(prefix="/search", tags=["search"])


@router.get("/jobs", response_model=list[JobRead])
async def semantic_search_jobs(
    query: str = Query(..., min_length=2),
    limit: int = Query(10, ge=1, le=50),
) -> list[JobRead]:
    """
    Find jobs by meaning, not just keywords.
    Example: query='backend engineer python' matches 'Senior Python Developer'.
    """
    query_vec = embed_text(query)

    async with async_session_factory() as session:
        jobs = (
            await session.scalars(
                select(Job)
                .where(Job.is_active == True)
                .order_by(Job.embedding.cosine_distance(query_vec))
                .limit(limit)
            )
        ).all()

    return [JobRead.model_validate(j) for j in jobs]


@router.get("/candidates", response_model=list[ResumeRead])
async def semantic_search_candidates(
    query: str = Query(..., min_length=2),
    limit: int = Query(10, ge=1, le=50),
    recruiter: User = Depends(get_current_recruiter),
) -> list[ResumeRead]:
    """
    Recruiter-only: find the best matching resumes for a natural-language query.
    Example: query='5 years FastAPI experience with PostgreSQL'.
    """
    query_vec = embed_text(query)

    async with async_session_factory() as session:
        resumes = (
            await session.scalars(
                select(Resume)
                .where(Resume.embedding.isnot(None))
                .order_by(Resume.embedding.cosine_distance(query_vec))
                .limit(limit)
            )
        ).all()

    return [ResumeRead.model_validate(r) for r in resumes]