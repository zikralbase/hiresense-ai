"""
Database engine and session factory.

The connection URL is read from app.core.config.settings,
which loads it from .env (local dev) or real environment
variables (production).
"""

from sqlalchemy.ext.asyncio import (
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import settings

engine = create_async_engine(settings.DATABASE_URL, echo=False)

async_session_factory = async_sessionmaker(engine, expire_on_commit=False)