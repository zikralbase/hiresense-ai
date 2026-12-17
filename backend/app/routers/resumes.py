"""
Resume endpoints.

POST /resumes/upload         — Upload a PDF resume for a job (parses with AI)
POST /resumes/{id}/score     — Score a resume against its job with AI
"""

import os
import uuid

from app.tasks.resume_tasks import parse_and_score_resume
from app.tasks.email_tasks import send_email_task
from app.services.embeddings import embed_text
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy import select

from app.core.db import async_session_factory
from app.core.deps import get_current_user
from app.models.job import Job
from app.models.resume import Resume
from app.models.user import User
from app.schemas.resume import ResumeRead
from app.services.resume_parser import parse_resume_file
from app.services.scoring import score_resume_vs_job

router = APIRouter(prefix="/resumes", tags=["resumes"])

# The folder where we save files (relative to the backend/ directory)
UPLOAD_DIR = "../uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload", response_model=ResumeRead, status_code=status.HTTP_201_CREATED)
async def upload_resume(
    job_id: int = Form(...),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    """
    Upload a PDF resume for a specific job and parse it with AI.
    """
    # 1. Validate file type
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are allowed",
        )

    async with async_session_factory() as session:
        # 2. Check if the job exists
        job = await session.scalar(select(Job).where(Job.id == job_id))
        if job is None:
            raise HTTPException(status_code=404, detail="Job not found")

        # 3. Save the file to disk with a unique name
        unique_filename = f"{uuid.uuid4().hex}_{file.filename}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)

        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)

        # 4. Parse the PDF with AI (may take 2-5 seconds)
        parsed = await parse_resume_file(file_path)

                # Build searchable text from parsed resume
        if parsed and "error" not in parsed:
            searchable = " ".join([
                str(parsed.get("summary", "")),
                " ".join(parsed.get("skills", [])),
                " ".join(parsed.get("education", [])),
            ])
            resume_embedding = embed_text(searchable)
        else:
            resume_embedding = None

        # 5. Save the record to the database
        resume = Resume(
            user_id=current_user.id,
            job_id=job_id,
            file_path=file_path,
            original_filename=file.filename,
            parsed_data=parsed,
        )
        session.add(resume)
        await session.commit()
        await session.refresh(resume)

        return ResumeRead.model_validate(resume)


@router.post("/{resume_id}/score", response_model=ResumeRead)
async def score_resume(
    resume_id: int,
    current_user: User = Depends(get_current_user),
):
    """
    Score a resume against its job.
    Only the candidate who uploaded the resume (or any recruiter) can trigger this.
    """
    async with async_session_factory() as session:
        resume = await session.scalar(
            select(Resume).where(Resume.id == resume_id)
        )
        if resume is None:
            raise HTTPException(status_code=404, detail="Resume not found")

        # Basic ownership check
        if current_user.role == "candidate" and resume.user_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not your resume")

        # Need parsed data to score
        if not resume.parsed_data or "error" in resume.parsed_data:
            raise HTTPException(
                status_code=400,
                detail="Resume has not been parsed successfully",
            )

        # Get the job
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
    embedding=resume_embedding,