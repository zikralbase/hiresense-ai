"""
Company model.

Each Company belongs to exactly one recruiter (1:1 via owner_id).
A company can have many jobs (defined in app/models/job.py).

The owner_id foreign key is UNIQUE — a recruiter can only own one
company. This is the "one-to-one" constraint.
"""

from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class Company(Base):
    """A company profile, owned by a recruiter."""

    __tablename__ = "companies"

    id: Mapped[int] = mapped_column(primary_key=True)

    # The recruiter who owns this company.
    # unique=True enforces 1:1: each user has at most one company.
    owner_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        index=True,
        nullable=False,
    )

    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    website: Mapped[str | None] = mapped_column(String(255), nullable=True)
    logo_url: Mapped[str | None] = mapped_column(String(500), nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # Relationship: back to the User. Not loaded by default (lazy="select").
    owner = relationship("User", back_populates="company")

    # Relationship: forward to jobs. We'll define Job in 3.2.
    # cascade="all, delete-orphan" means: if the company is deleted,
    # all its jobs are deleted too (avoids orphan rows).
    jobs = relationship(
        "Job", back_populates="company", cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:
        return f"<Company(id={self.id}, name={self.name})>"