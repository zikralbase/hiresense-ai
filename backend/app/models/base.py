"""
Shared declarative base for all SQLAlchemy models.

Every model (User, Job, Resume, ...) must inherit from this Base.
SQLAlchemy uses Base.metadata to know which tables to create.
"""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Base class for all ORM models."""
    pass