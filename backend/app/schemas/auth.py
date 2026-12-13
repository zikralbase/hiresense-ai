"""
Pydantic schemas for authentication endpoints.

These define what the API accepts (requests) and returns (responses).
They are intentionally separate from SQLAlchemy models — the API
should never expose `hashed_password`.
"""

from pydantic import BaseModel, EmailStr, Field

from app.models.user import UserRole


# ---------------------------------------------------------------------------
# Requests
# ---------------------------------------------------------------------------

class UserRegister(BaseModel):
    """Payload for POST /auth/register."""
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: UserRole
    full_name: str | None = Field(default=None, max_length=255)


class UserLogin(BaseModel):
    """Payload for POST /auth/login."""
    email: EmailStr
    password: str


# ---------------------------------------------------------------------------
# Responses
# ---------------------------------------------------------------------------

class UserRead(BaseModel):
    """Public user info — never includes hashed_password."""
    id: int
    email: EmailStr
    role: UserRole
    full_name: str | None

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    """Returned by register and login."""
    access_token: str
    token_type: str = "bearer"
    user: UserRead