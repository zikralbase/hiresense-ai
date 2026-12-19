"""
Pydantic schemas for Company endpoints.
"""

from datetime import datetime
from pydantic import BaseModel, Field, HttpUrl


class CompanyCreate(BaseModel):
    """Payload for POST /companies."""
    name: str = Field(min_length=1, max_length=255)
    description: str | None = None
    website: HttpUrl | None = None
    logo_url: HttpUrl | None = None


class CompanyRead(BaseModel):
    """Public company info."""
    id: int
    name: str
    description: str | None
    website: str | None
    logo_url: str | None
    owner_id: int
    owner_email: str | None = None
    created_at: datetime

    model_config = {"from_attributes": True}

    class CompanyUpdate(BaseModel):
     """Payload for PUT /companies/me — all fields optional."""
     name: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = None
    website: HttpUrl | None = None
    logo_url: HttpUrl | None = None