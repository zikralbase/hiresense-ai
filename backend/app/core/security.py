"""
Security primitives: password hashing and JWT tokens.

Password hashing uses Argon2 via pwdlib (recommended by FastAPI).
JWT uses PyJWT with HS256 and the SECRET_KEY from settings.
"""

from datetime import datetime, timedelta, timezone

import jwt
from pwdlib import PasswordHash

from app.core.config import settings

# ---------------------------------------------------------------------------
# Password hashing (Argon2)
# ---------------------------------------------------------------------------

# PasswordHash.recommended() uses Argon2 with secure default parameters.
_password_hash = PasswordHash.recommended()


def hash_password(plain_password: str) -> str:
    """Hash a plaintext password for storage. Never store plaintext."""
    return _password_hash.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Return True if plaintext matches the stored hash."""
    return _password_hash.verify(plain_password, hashed_password)


# ---------------------------------------------------------------------------
# JWT tokens
# ---------------------------------------------------------------------------

def create_access_token(
    user_id: int,
    role: str,
    expires_minutes: int | None = None,
) -> str:
    """
    Create a signed JWT for the given user.

    Payload claims:
      sub  — subject (user id as string; JWT spec requires string)
      role — "recruiter" or "candidate" (used for RBAC later)
      exp  — expiry timestamp (UTC)
    """
    if expires_minutes is None:
        expires_minutes = settings.ACCESS_TOKEN_EXPIRE_MINUTES

    expire = datetime.now(timezone.utc) + timedelta(minutes=expires_minutes)

    payload = {
        "sub": str(user_id),
        "role": role,
        "exp": expire,
    }

    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_token(token: str) -> dict:
    """
    Decode and verify a JWT. Raises jwt.InvalidTokenError on failure
    (bad signature, expired, malformed).
    """
    return jwt.decode(
        token,
        settings.SECRET_KEY,
        algorithms=[settings.ALGORITHM],
    )