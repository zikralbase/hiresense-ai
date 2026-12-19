"""
Company endpoints.

POST /companies/me   — Create the current recruiter's company (recruiter only)
GET  /companies/me   — Fetch the current recruiter's company (recruiter only)
PUT  /companies/me   — Update the current recruiter's company (recruiter only)
GET  /companies/{id} — Public: fetch any company by id
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select

from app.core.db import async_session_factory
from app.core.deps import get_current_recruiter
from app.models.company import Company
from app.models.user import User
from app.schemas.company import CompanyCreate, CompanyRead, CompanyUpdate

router = APIRouter(prefix="/companies", tags=["companies"])


async def _with_owner_email(session, company: Company) -> CompanyRead:
    """Build a CompanyRead response and attach the owner's email."""
    owner = await session.scalar(select(User).where(User.id == company.owner_id))
    resp = CompanyRead.model_validate(company)
    if owner is not None:
        resp.owner_email = owner.email
    return resp


@router.post("/me", response_model=CompanyRead, status_code=status.HTTP_201_CREATED)
async def create_my_company(
    payload: CompanyCreate,
    recruiter: User = Depends(get_current_recruiter),
) -> CompanyRead:
    """
    Create a company profile for the current recruiter.
    Fails with 409 if the recruiter already has a company.
    """
    async with async_session_factory() as session:
        existing = await session.scalar(
            select(Company).where(Company.owner_id == recruiter.id)
        )
        if existing is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="You already have a company profile",
            )

        company = Company(
            owner_id=recruiter.id,
            name=payload.name,
            description=payload.description,
            website=str(payload.website) if payload.website else None,
            logo_url=str(payload.logo_url) if payload.logo_url else None,
        )
        session.add(company)
        await session.commit()
        await session.refresh(company)

        return await _with_owner_email(session, company)


@router.get("/me", response_model=CompanyRead)
async def get_my_company(
    recruiter: User = Depends(get_current_recruiter),
) -> CompanyRead:
    """
    Fetch the current recruiter's company.
    """
    async with async_session_factory() as session:
        company = await session.scalar(
            select(Company).where(Company.owner_id == recruiter.id)
        )
        if company is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="You have not created a company profile yet",
            )
        return await _with_owner_email(session, company)


@router.put("/me", response_model=CompanyRead)
async def update_my_company(
    payload: CompanyUpdate,
    recruiter: User = Depends(get_current_recruiter),
) -> CompanyRead:
    """
    Update the current recruiter's company profile.
    Only fields provided in the payload are changed.
    """
    async with async_session_factory() as session:
        company = await session.scalar(
            select(Company).where(Company.owner_id == recruiter.id)
        )
        if company is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="You don't have a company profile yet",
            )

        if payload.name is not None:
            company.name = payload.name
        if payload.description is not None:
            company.description = payload.description
        if payload.website is not None:
            company.website = str(payload.website)
        if payload.logo_url is not None:
            company.logo_url = str(payload.logo_url)

        await session.commit()
        await session.refresh(company)
        return await _with_owner_email(session, company)


@router.get("/{company_id}", response_model=CompanyRead)
async def get_company(company_id: int) -> CompanyRead:
    """
    Public: fetch any company by id.
    """
    async with async_session_factory() as session:
        company = await session.scalar(
            select(Company).where(Company.id == company_id)
        )
        if company is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Company not found",
            )
        return await _with_owner_email(session, company)