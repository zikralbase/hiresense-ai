"""
One-time script to create all tables defined by our ORM models.

Usage (from backend/, with venv active):
    python -m scripts.create_tables

This is idempotent — running it multiple times is safe. Existing
tables are left untouched. As we add models (Job, Resume, ...),
they'll be created here too.
"""

import asyncio

from app.core.db import engine
from app.models import Base

# IMPORTANT: importing the models package registers every model
# with Base.metadata. If you add a new model file, make sure it's
# imported in app/models/__init__.py, or it won't get created.
import app.models  # noqa: F401  (imports ALL models for side effect)


async def create_tables() -> None:
    """Create all tables that don't yet exist."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await engine.dispose()
    print("✅ Tables created (or already existed).")


if __name__ == "__main__":
    asyncio.run(create_tables())