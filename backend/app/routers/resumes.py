"""
Resume endpoints.

POST /resumes/upload              — Upload a PDF resume for a job
POST /resumes/{id}/score          — Score a resume against its job with AI
PATCH /resumes/{id}/decision      — Recruiter rating + status + offer email
"""

import os
import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy import select

from app.core.db import async_session_factory
from app.core.deps import get_current_recruiter, get_current_user
from app.models.company import Company
from app.models.job import Job
from app.models.resume import Resume
from app.models.user import User
from app.schemas.resume import ResumeDecision, ResumeRead
from app.services.embeddings import embed_text
from app.services.scoring import score_resume_vs_job
from app.tasks.email_tasks import send_email_task
from app.tasks.resume_tasks import parse_and_score_resume

router = APIRouter(prefix="/resumes", tags=["resumes"])

UPLOAD_DIR = "../uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload", response_model=ResumeRead, status_code=status.HTTP_202_ACCEPTED)
async def upload_resume(
    job_id: int = Form(...),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    """
    Upload a PDF resume for a specific job.
    Saves the file, creates the DB record, and queues AI parsing + scoring
    as a background job. Returns 202 Accepted immediately.
    """
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are allowed",
        )

    async with async_session_factory() as session:
        job = await session.scalar(select(Job).where(Job.id == job_id))
        if job is None:
            raise HTTPException(status_code=404, detail="Job not found")

        unique_filename = f"{uuid.uuid4().hex}_{file.filename}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)

        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)

        # Placeholder embedding from filename so the row has a vector immediately;
        # the background task will overwrite it with the real resume embedding.
        initial_embedding = embed_text(file.filename or "resume")

        resume = Resume(
            user_id=current_user.id,
            job_id=job_id,
            file_path=file_path,
            original_filename=file.filename,
            embedding=initial_embedding,
        )
        session.add(resume)
        await session.commit()
        await session.refresh(resume)

        job_title = job.title

    # Queue background jobs
    parse_and_score_resume.delay(resume.id)
    send_email_task.delay(
        to_email=current_user.email,
        subject="Your application was received",
        body=f"Thanks for applying! We'll be in touch about the {job_title} role.",
    )

    return ResumeRead.model_validate(resume)


@router.post("/{resume_id}/score", response_model=ResumeRead)
async def score_resume(
    resume_id: int,
    current_user: User = Depends(get_current_user),
):
    """
    Score a resume against its job.
    """
    async with async_session_factory() as session:
        resume = await session.scalar(select(Resume).where(Resume.id == resume_id))
        if resume is None:
            raise HTTPException(status_code=404, detail="Resume not found")

        if current_user.role == "candidate" and resume.user_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not your resume")

        if not resume.parsed_data or "error" in resume.parsed_data:
            raise HTTPException(
                status_code=400,
                detail="Resume has not been parsed successfully",
            )

        job = await session.scalar(select(Job).where(Job.id == resume.job_id))
        if job is None:
            raise HTTPException(status_code=404, detail="Job not found")

        score, explanation = await score_resume_vs_job(
            parsed_resume=resume.parsed_data,
            job_title=job.title,
            job_description=job.description,
        )

        resume.match_score = score
        resume.match_explanation = explanation
        await session.commit()
        await session.refresh(resume)

        return ResumeRead.model_validate(resume)


@router.patch("/{resume_id}/decision", response_model=ResumeRead)
async def update_resume_decision(
    resume_id: int,
    payload: ResumeDecision,
    recruiter: User = Depends(get_current_recruiter),
):
    """
    Recruiter sets a 1–5 star rating and/or pipeline status for an applicant.
    If status is set to 'offered', an email notification is queued for the candidate.
    """
    async with async_session_factory() as session:
        resume = await session.scalar(select(Resume).where(Resume.id == resume_id))
        if resume is None:
            raise HTTPException(status_code=404, detail="Resume not found")

        # Make sure the recruiter owns the job's company
        job = await session.scalar(select(Job).where(Job.id == resume.job_id))
        if job is None:
            raise HTTPException(status_code=404, detail="Job not found")

        company = await session.scalar(
            select(Company).where(Company.owner_id == recruiter.id)
        )
        if company is None or company.id != job.company_id:
            raise HTTPException(status_code=403, detail="Not your job")

        old_status = resume.recruiter_status

        if payload.rating is not None:
            resume.recruiter_rating = payload.rating
        if payload.status is not None:
            resume.recruiter_status = payload.status

        await session.commit()
        await session.refresh(resume)

        candidate = await session.scalar(
            select(User).where(User.id == resume.user_id)
        )
        candidate_email = candidate.email if candidate else None
        job_title = job.title
        company_name = company.name
        new_status = resume.recruiter_status

    # Send offer email when status transitions to "offered"
    if (
        candidate_email
        and new_status == "offered"
        and old_status != "offered"
    ):
        send_email_task.delay(
            to_email=candidate_email,
            subject=f"Offer for {job_title} at {company_name}",
            body=(
                f"Congratulations! {company_name} has moved your application "
                f"for {job_title} to the Offer stage. The recruiter will contact "
                f"you shortly with next steps."
            ),
        )

    return ResumeRead.model_validate(resume)