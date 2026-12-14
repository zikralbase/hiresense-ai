"""
Resume endpoints.
POST /resumes/upload — Upload a PDF resume and apply to a job.
"""

import os
import uuid
from app.services.resume_parser import parse_resume_file
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy import select

from app.core.db import async_session_factory
from app.core.deps import get_current_user
from app.models.job import Job
from app.models.resume import Resume
from app.models.user import User
from app.schemas.resume import ResumeRead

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
    Upload a PDF resume for a specific job.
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

        # 3. Save the file to disk with a unique name to prevent overwrites
        unique_filename = f"{uuid.uuid4().hex}_{file.filename}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)

        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)

                # 4. Parse the PDF with AI (may take 2-5 seconds)
        parsed = await parse_resume_file(file_path)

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