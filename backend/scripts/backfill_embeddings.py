"""
One-time backfill: generate embeddings for existing jobs and resumes.
Run from backend/ with venv active:
    python -m scripts.backfill_embeddings
"""

import asyncio
from sqlalchemy import select

from app.core.db import async_session_factory
from app.models.job import Job
from app.models.resume import Resume
from app.services.embeddings import embed_text


async def backfill() -> None:
    async with async_session_factory() as session:
        jobs = (await session.scalars(select(Job))).all()
        for job in jobs:
            text = f"{job.title}\n{job.description}\n{job.location or ''}"
            job.embedding = embed_text(text)

        resumes = (await session.scalars(select(Resume))).all()
        for resume in resumes:
            if resume.parsed_data and "error" not in resume.parsed_data:
                summary = str(resume.parsed_data.get("summary", ""))
                skills = " ".join(resume.parsed_data.get("skills", []))
                education = " ".join(resume.parsed_data.get("education", []))
                text = f"{summary} {skills} {education}".strip()
                resume.embedding = embed_text(text)

        await session.commit()
        print(f"Backfilled {len(jobs)} jobs and {len(resumes)} resumes")


if __name__ == "__main__":
    asyncio.run(backfill())