"""
Job model.

Each Job belongs to exactly one Company (1:N). A company can have
many jobs, but every job must have exactly one company_id.

`employment_type` is an enum with the common industry values:
full_time, part_time, contract, internship.
"""

import enum
from pgvector.sqlalchemy import Vector
from datetime import datetime


from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class EmploymentType(str, enum.Enum):
    FULL_TIME = "full_time"
    PART_TIME = "part_time"
    CONTRACT = "contract"
    INTERNSHIP = "internship"


class Job(Base):
    """A job listing posted by a company."""

    __tablename__ = "jobs"

    id: Mapped[int] = mapped_column(primary_key=True)

    # Foreign key: which company posted this job.
    # Not unique — many jobs can belong to the same company.
    company_id: Mapped[int] = mapped_column(
        ForeignKey("companies.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )

    title: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    location: Mapped[str | None] = mapped_column(String(255), nullable=True)
    employment_type: Mapped[EmploymentType] = mapped_column(
        Enum(EmploymentType, name="employment_type", native_enum=True),
        nullable=False,
        default=EmploymentType.FULL_TIME,
    )

    # Salary range — nullable because some jobs don't publish it.
    # Integer means "annual salary in USD" (or local currency — your choice).
    salary_min: Mapped[int | None] = mapped_column(Integer, nullable=True)
    salary_max: Mapped[int | None] = mapped_column(Integer, nullable=True)

    is_active: Mapped[bool] = mapped_column(
        default=True, nullable=False, index=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # Relationship: back to the company.
    company = relationship("Company", back_populates="jobs")
    embedding: Mapped[list[float] | None] = mapped_column(Vector(384), nullable=True)
    resumes = relationship("Resume", back_populates="job", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Job(id={self.id}, title={self.title!r}, company_id={self.company_id})>"
        