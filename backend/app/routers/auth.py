"""
Authentication router: register and login.

Both endpoints return a JWT the client stores and sends back via
`Authorization: Bearer <token>` on subsequent requests.
"""
from fastapi.security import OAuth2PasswordRequestForm
from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select

from app.core.db import async_session_factory
from app.core.deps import get_current_user
from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User
from app.schemas.auth import TokenResponse, UserLogin, UserRead, UserRegister

router = APIRouter(prefix="/auth", tags=["auth"])


def _token_response(user: User) -> TokenResponse:
    """Build the token response for a user."""
    token = create_access_token(user_id=user.id, role=user.role.value)
    return TokenResponse(
        access_token=token,
        user=UserRead.model_validate(user),
    )


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: UserRegister) -> TokenResponse:
    """
    Create a new user account.
    """
    async with async_session_factory() as session:
        existing = await session.scalar(
            select(User).where(User.email == payload.email)
        )
        if existing is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email already registered",
            )

        user = User(
            email=payload.email,
            hashed_password=hash_password(payload.password),
            role=payload.role,
            full_name=payload.full_name,
        )
        session.add(user)
        await session.commit()
        await session.refresh(user)

        return _token_response(user)


@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLogin) -> TokenResponse:
    """
    Log in with email + password.
    """
    async with async_session_factory() as session:
        user = await session.scalar(
            select(User).where(User.email == payload.email)
        )

        dummy_hash = "$argon2id$v=19$m=65536,t=3,p=4$ZHVtbXlzYWx0ZHVtbXlzYWx0$0000000000000000000000000000000000000000000"
        stored_hash = user.hashed_password if user else dummy_hash
        password_ok = verify_password(payload.password, stored_hash)

        if user is None or not password_ok:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )

        return _token_response(user)


@router.get("/me", response_model=UserRead)
async def read_users_me(current_user: User = Depends(get_current_user)) -> UserRead:
    """
    Get the currently logged-in user's profile.
    This endpoint is protected: it requires a valid Bearer token.
    """
    return UserRead.model_validate(current_user)

@router.post("/login/swagger", include_in_schema=True, tags=["auth"])
async def login_swagger(form_data: Annotated[OAuth2PasswordRequestForm, Depends()]):
    """
    Special endpoint ONLY for Swagger UI's green Authorize button.
    It accepts form data (where 'username' is the email) and returns a token.
    """
    # We reuse our existing login logic by passing the form data as a UserLogin model
    payload = UserLogin(email=form_data.username, password=form_data.password)
    return await login(payload)