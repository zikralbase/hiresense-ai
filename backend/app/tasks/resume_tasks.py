"""
Background tasks for resume processing.

These run in the Celery worker, NOT inside the HTTP request.
"""

import logging

from sqlalchemy import select

from app.celery_app import celery_app
from app.core.db import async_session_factory
from app.models.job import Job
from app.models.resume import Resume
from app.services.resume_parser import parse_resume_file
from app.services.scoring import score_resume_vs_job

logger = logging.getLogger(__name__)


@celery_app.task(bind=True, max_retries=2, default_retry_delay=10)
def parse_and_score_resume(self, resume_id: int):
    """
    Parse a resume PDF with AI, then score it against its job.

    This runs in the Celery worker. We use asyncio.run() to call
    our async functions because Celery tasks are synchronous.
    """
    import asyncio

    async def _run():
        async with async_session_factory() as session:
            resume = await session.scalar(
                select(Resume).where(Resume.id == resume_id)
            )
            if resume is None:
                logger.error("Resume %s not found", resume_id)
                return

            # 1. Parse the PDF
            try:
                parsed = await parse_resume_file(resume.file_path)
            except Exception as exc:
                logger.exception("Parsing failed for resume %s", resume_id)
                raise self.retry(exc=exc)

            resume.parsed_data = parsed

            # 2. If parse succeeded, score against the job
            if parsed and "error" not in parsed:
                job = await session.scalar(
                    select(Job).where(Job.id == resume.job_id)
                )
                if job is not None:
                    score, explanation = await score_resume_vs_job(
                        parsed_resume=parsed,
                        job_title=job.title,
                        job_description=job.description,
                    )
                    resume.match_score = score
                    resume.match_explanation = explanation

            await session.commit()

            # 3. Send a notification email (stub for now)
            logger.info("Resume %s processed and scored", resume_id)

    try:
        asyncio.run(_run())
    except Exception as exc:
        logger.exception("Task failed for resume %s", resume_id)
        raise self.retry(exc=exc)