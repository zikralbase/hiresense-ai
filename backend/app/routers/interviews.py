"""
Interview simulator endpoints.

POST /interviews/start            — start a new interview for a job (candidate only)
POST /interviews/{id}/message     — send the candidate's answer, get AI's next question
GET  /interviews/{id}/report      — get the final report (recruiter or the candidate)
GET  /interviews/{id}             — get the full transcript
GET  /interviews                  — recruiter: list all interviews for their jobs
"""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.core.db import async_session_factory
from app.core.deps import get_current_user
from app.models.interview import InterviewMessage, InterviewSession, InterviewStatus
from app.models.job import Job
from app.models.user import User
from app.schemas.interview import (
    InterviewRead,
    InterviewStart,
    InterviewStartResponse,
    MessageCreate,
)
from app.services.interview import ai_reply, generate_final_report

router = APIRouter(prefix="/interviews", tags=["interviews"])

# Hard limit so the interview doesn't go on forever
MAX_TURNS = 8


@router.post("/start", response_model=InterviewStartResponse, status_code=status.HTTP_201_CREATED)
async def start_interview(
    payload: InterviewStart,
    current_user: User = Depends(get_current_user),
):
    """Start a new screening interview for a job. Candidate only."""
    if current_user.role != "candidate":
        raise HTTPException(403, "Only candidates can start interviews")

    async with async_session_factory() as session:
        job = await session.scalar(select(Job).where(Job.id == payload.job_id))
        if job is None:
            raise HTTPException(404, "Job not found")

        session_obj = InterviewSession(
            candidate_id=current_user.id,
            job_id=payload.job_id,
        )
        session.add(session_obj)
        await session.commit()

        # AI's opening question
        opening = await ai_reply(
            conversation=[{"role": "user", "content": "Please start the interview."}],
            job_title=job.title,
            job_description=job.description,
        )

        ai_msg = InterviewMessage(
            session_id=session_obj.id,
            role="assistant",
            content=opening,
        )
        session.add(ai_msg)
        await session.commit()

        # Re-fetch with messages eagerly loaded for the response
        session_obj = await session.scalar(
            select(InterviewSession)
            .where(InterviewSession.id == session_obj.id)
            .options(selectinload(InterviewSession.messages))
        )

        return InterviewStartResponse(
            session=InterviewRead.model_validate(session_obj)
        )


@router.post("/{interview_id}/message", response_model=InterviewRead)
async def send_message(
    interview_id: int,
    payload: MessageCreate,
    current_user: User = Depends(get_current_user),
):
    """Send a candidate answer. The AI replies with the next question."""
    async with async_session_factory() as session:
        interview = await session.scalar(
            select(InterviewSession)
            .where(InterviewSession.id == interview_id)
            .options(selectinload(InterviewSession.messages))
        )
        if interview is None:
            raise HTTPException(404, "Interview not found")
        if interview.candidate_id != current_user.id:
            raise HTTPException(403, "Not your interview")
        if interview.status == InterviewStatus.COMPLETED:
            raise HTTPException(400, "Interview already completed")

        # Save candidate's message
        candidate_msg = InterviewMessage(
            session_id=interview.id,
            role="user",
            content=payload.content,
        )
        session.add(candidate_msg)
        await session.commit()

        # Build conversation history for the AI
        history = (
            await session.scalars(
                select(InterviewMessage)
                .where(InterviewMessage.session_id == interview.id)
                .order_by(InterviewMessage.id)
            )
        ).all()

        conversation = [
            {"role": m.role, "content": m.content}
            for m in history
        ]

        # Check if we hit MAX_TURNS -> finish the interview
        if len(conversation) >= MAX_TURNS:
            job = await session.scalar(select(Job).where(Job.id == interview.job_id))
            report = await generate_final_report(
                conversation=conversation,
                job_title=job.title,
            )
            interview.status = InterviewStatus.COMPLETED
            interview.final_report = report
            interview.completed_at = datetime.now(timezone.utc)
            await session.commit()
            interview = await session.scalar(
                select(InterviewSession)
                .where(InterviewSession.id == interview.id)
                .options(selectinload(InterviewSession.messages))
            )
            return InterviewRead.model_validate(interview)

        # Otherwise, generate the next AI reply
        job = await session.scalar(select(Job).where(Job.id == interview.job_id))
        reply = await ai_reply(
            conversation=conversation,
            job_title=job.title,
            job_description=job.description,
        )

        ai_msg = InterviewMessage(
            session_id=interview.id,
            role="assistant",
            content=reply,
        )
        session.add(ai_msg)
        await session.commit()

        # Re-fetch with messages loaded for the response
        interview = await session.scalar(
            select(InterviewSession)
            .where(InterviewSession.id == interview.id)
            .options(selectinload(InterviewSession.messages))
        )
        return InterviewRead.model_validate(interview)


@router.get("/{interview_id}", response_model=InterviewRead)
async def get_interview(
    interview_id: int,
    current_user: User = Depends(get_current_user),
):
    """Get the full transcript of an interview (candidate who owns it or a recruiter)."""
    async with async_session_factory() as session:
        interview = await session.scalar(
            select(InterviewSession)
            .where(InterviewSession.id == interview_id)
            .options(selectinload(InterviewSession.messages))
        )
        if interview is None:
            raise HTTPException(404, "Interview not found")
        if current_user.role == "candidate" and interview.candidate_id != current_user.id:
            raise HTTPException(403, "Not your interview")
        return InterviewRead.model_validate(interview)


@router.get("/{interview_id}/report", response_model=InterviewRead)
async def get_interview_report(
    interview_id: int,
    current_user: User = Depends(get_current_user),
):
    """Get the final report once the interview is completed."""
    async with async_session_factory() as session:
        interview = await session.scalar(
            select(InterviewSession)
            .where(InterviewSession.id == interview_id)
            .options(selectinload(InterviewSession.messages))
        )
        if interview is None:
            raise HTTPException(404, "Interview not found")
        if current_user.role == "candidate" and interview.candidate_id != current_user.id:
            raise HTTPException(403, "Not your interview")
        if interview.status != InterviewStatus.COMPLETED:
            raise HTTPException(400, "Interview not yet completed")
        return InterviewRead.model_validate(interview)


@router.get("", response_model=list[InterviewRead])
async def list_interviews(
    current_user: User = Depends(get_current_user),
):
    """Recruiter: see all interviews for jobs owned by their company."""
    if current_user.role != "recruiter":
        raise HTTPException(403, "Only recruiters can list all interviews")

    from app.models.company import Company

    async with async_session_factory() as session:
        company = await session.scalar(
            select(Company).where(Company.owner_id == current_user.id)
        )
        if company is None:
            raise HTTPException(400, "Create a company first")

        job_ids = [
            j.id
            for j in (
                await session.scalars(select(Job).where(Job.company_id == company.id))
            ).all()
        ]
        if not job_ids:
            return []

        interviews = (
            await session.scalars(
                select(InterviewSession)
                .options(selectinload(InterviewSession.messages))  # ← KEY FIX
                .where(InterviewSession.job_id.in_(job_ids))
                .order_by(InterviewSession.created_at.desc())
            )
        ).all()
        return [InterviewRead.model_validate(i) for i in interviews]