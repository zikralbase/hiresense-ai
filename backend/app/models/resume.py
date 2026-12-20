"""
Resume model.

Links a candidate's uploaded PDF to a specific job application,
and stores AI scoring plus the recruiter's manual rating/decision.
"""

from datetime import datetime

from pgvector.sqlalchemy import Vector
from sqlalchemy import DateTime, ForeignKey, Integer, JSON, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class Resume(Base):
    __tablename__ = "resumes"

    id: Mapped[int] = mapped_column(primary_key=True)

    # The candidate who uploaded this resume
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )

    # The job they applied to
    job_id: Mapped[int] = mapped_column(
        ForeignKey("jobs.id", ondelete="CASCADE"), index=True, nullable=False
    )

    # Where the file is saved on the server (e.g., "uploads/1_abc123.pdf")
    file_path: Mapped[str] = mapped_column(String(500), nullable=False)

    # What the user named the file (e.g., "John_Doe_Resume.pdf")
    original_filename: Mapped[str] = mapped_column(String(255), nullable=False)

    # Structured data extracted by the AI parser (Phase 6)
    parsed_data: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    # AI scoring (Phase 7)
    match_score: Mapped[int | None] = mapped_column(Integer, nullable=True)
    match_explanation: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Recruiter manual decision (Phase 10 extension)
    # 1–5 stars, and a pipeline status
    recruiter_rating: Mapped[int | None] = mapped_column(Integer, nullable=True)
    recruiter_status: Mapped[str] = mapped_column(
        String(30), nullable=False, server_default="new", default="new"
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    embedding: Mapped[list[float] | None] = mapped_column(Vector(384), nullable=True)

    # Relationships
    user = relationship("User", back_populates="resumes")
    job = relationship("Job", back_populates="resumes")

    def __repr__(self) -> str:
        return f"<Resume(id={self.id}, user_id={self.user_id}, job_id={self.job_id})>"