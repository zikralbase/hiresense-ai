"""
User model — the single source of truth for the `users` table.

Roles:
  - "recruiter"  → can create companies and post jobs
  - "candidate"  → can browse jobs and apply

Passwords are NEVER stored in plaintext. The `hashed_password`
column stores a bcrypt hash (we'll implement hashing in Step 2.5).
"""

import enum
from datetime import datetime

from sqlalchemy import DateTime, Enum, String, func
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.orm import relationship

from app.models.base import Base


class UserRole(str, enum.Enum):
    """Allowed values for User.role."""
    RECRUITER = "recruiter"
    CANDIDATE = "candidate"


class User(Base):
    """A HireSense AI user — either a recruiter or a candidate."""

    __tablename__ = "users"

    # Primary key — auto-incrementing integer.
    id: Mapped[int] = mapped_column(primary_key=True)

    # Email must be unique across all users — it's the login identifier.
    email: Mapped[str] = mapped_column(
        String(255), unique=True, index=True, nullable=False
    )

    # Stores the bcrypt hash, never the raw password.
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)

    # "recruiter" or "candidate". SQLAlchemy will enforce this at the DB level.
    role: Mapped[UserRole] = mapped_column(
        Enum(UserRole, name="user_role", native_enum=True),
        nullable=False,
    )

    # Optional display name — filled in later on the profile page.
    full_name: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # Timestamps — set automatically by the database.
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

        # Relationship: a recruiter owns at most one company.
    # uselist=False enforces the 1:1 in Python-land.
    company = relationship(
        "Company", back_populates="owner", uselist=False, cascade="all, delete-orphan"
    )


    resumes = relationship("Resume", back_populates="user", cascade="all, delete-orphan")
    

    def __repr__(self) -> str:
        return f"<User(id={self.id}, email={self.email}, role={self.role.value})>"