"""
Pydantic schemas for Resume endpoints.
"""

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class ResumeRead(BaseModel):
    id: int
    user_id: int
    job_id: int
    file_path: str
    original_filename: str
    parsed_data: dict[str, Any] | None = None
    match_score: int | None = None
    match_explanation: str | None = None
    recruiter_rating: int | None = None
    recruiter_status: str = "new"
    created_at: datetime

    model_config = {"from_attributes": True}


class ResumeDecision(BaseModel):
    """Payload for PATCH /resumes/{id}/decision."""
    rating: int | None = Field(default=None, ge=1, le=5)
    status: str = Field(default="new", pattern="^(new|shortlisted|interviewed|offered|rejected)$")