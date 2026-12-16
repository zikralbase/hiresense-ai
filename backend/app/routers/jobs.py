"""
Job endpoints.

POST /jobs                    — Create a job for the current recruiter's company
GET  /jobs                    — Public: browse all active jobs (with pagination)
GET  /jobs/my                 — Recruiter: list their own jobs
GET  /jobs/{job_id}           — Public: get job details
GET  /jobs/{job_id}/applicants — Recruiter: ranked applicants for a job
"""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select

from app.core.db import async_session_factory
from app.core.deps import get_current_recruiter
from app.models.company import Company
from app.models.job import Job
from app.models.resume import Resume
from app.models.user import User
from app.schemas.job import JobCreate, JobRead
from app.schemas.resume import ResumeRead
from app.services.embeddings import embed_text

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.post("", response_model=JobRead, status_code=status.HTTP_201_CREATED)
async def create_job(
    payload: JobCreate,
    recruiter: User = Depends(get_current_recruiter),
) -> JobRead:
    """
    Create a new job posting under the current recruiter's company.
    The recruiter must already have a company profile.
    """
    async with async_session_factory() as session:
        company = await session.scalar(
            select(Company).where(Company.owner_id == recruiter.id)
        )
        if company is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Create a company profile before posting jobs",
            )

        job_text = f"{payload.title}\n{payload.description}\n{payload.location or ''}"
        job_embedding = embed_text(job_text)

        job = Job(
            company_id=company.id,
            title=payload.title,
            description=payload.description,
            location=payload.location,
            employment_type=payload.employment_type,
            salary_min=payload.salary_min,
            salary_max=payload.salary_max,
            embedding=job_embedding,
        )
        session.add(job)
        await session.commit()
        await session.refresh(job)

        return JobRead.model_validate(job)


@router.get("", response_model=list[JobRead])
async def list_jobs(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
) -> list[JobRead]:
    """
    Public: list active job postings with pagination.
    Sorted newest first.
    """
    async with async_session_factory() as session:
        result = await session.scalars(
            select(Job)
            .where(Job.is_active == True)  # noqa: E712
            .order_by(Job.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        jobs = result.all()

    return [JobRead.model_validate(j) for j in jobs]


@router.get("/my", response_model=list[JobRead])
async def get_my_jobs(
    recruiter: User = Depends(get_current_recruiter),
) -> list[JobRead]:
    """Recruiter-only: list all jobs posted by this recruiter's company."""
    async with async_session_factory() as session:
        company = await session.scalar(
            select(Company).where(Company.owner_id == recruiter.id)
        )
        if company is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Create a company profile first",
            )

        jobs = (
            await session.scalars(
                select(Job)
                .where(Job.company_id == company.id)
                .order_by(Job.created_at.desc())
            )
        ).all()
        return [JobRead.model_validate(j) for j in jobs]


@router.get("/{job_id}", response_model=JobRead)
async def get_job(job_id: int) -> JobRead:
    """Public: get a single job by id."""
    async with async_session_factory() as session:
        job = await session.scalar(select(Job).where(Job.id == job_id))
        if job is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Job not found",
            )
        return JobRead.model_validate(job)


@router.get("/{job_id}/applicants", response_model=list[ResumeRead])
async def get_job_applicants(
    job_id: int,
    recruiter: User = Depends(get_current_recruiter),
) -> list[ResumeRead]:
    """
    Recruiter-only: get all applicants for a job, ranked by match score.
    Unscored applications go to the bottom.
    """
    async with async_session_factory() as session:
        job = await session.scalar(select(Job).where(Job.id == job_id))
        if job is None:
            raise HTTPException(status_code=404, detail="Job not found")

        company = await session.scalar(
            select(Company).where(Company.owner_id == recruiter.id)
        )
        if company is None or company.id != job.company_id:
            raise HTTPException(status_code=403, detail="Not your job")

        resumes = (
            await session.scalars(
                select(Resume)
                .where(Resume.job_id == job_id)
                .order_by(Resume.match_score.desc().nulls_last())
            )
        ).all()

        return [ResumeRead.model_validate(r) for r in resumes]