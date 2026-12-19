"""
FastAPI dependencies for authentication and authorization.
"""
import app.core.deps as deps_module
from app.models.user import User, UserRole
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
import jwt
from sqlalchemy import select

from app.core.config import settings
from app.core.db import async_session_factory
from app.models.user import User

# This tells FastAPI where the client should go to get a token.
# It also makes the "Authorize" button appear in the /docs page.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login/swagger")

async def get_current_user(token: str = Depends(oauth2_scheme)) -> User:
    """
    Decode the JWT, verify it, and return the User from the database.
    Raises 401 if the token is invalid or the user no longer exists.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        # Decode the token using our existing security helper
        payload = jwt.decode(
            token, 
            settings.SECRET_KEY, 
            algorithms=[settings.ALGORITHM]
        )
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except jwt.InvalidTokenError:
        raise credentials_exception

    # Fetch the user from the database
    async with async_session_factory() as session:
        user = await session.scalar(select(User).where(User.id == int(user_id)))
        
    if user is None:
        raise credentials_exception
        
    return user

async def get_current_recruiter(
    current_user: User = Depends(get_current_user),
) -> User:
    """
    Dependency that requires the current user to have the recruiter role.

    Returns the User object if they are a recruiter.
    Raises 403 Forbidden otherwise (including for valid candidates).

    Usage:
        @router.post("/jobs")
        async def create_job(recruiter: User = Depends(get_current_recruiter)):
            ...
    """
    if current_user.role != UserRole.RECRUITER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only recruiters can perform this action",
        )
    return current_user