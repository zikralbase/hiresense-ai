"""
Pydantic schemas for Job endpoints.
"""

from datetime import datetime
from pydantic import BaseModel, Field, model_validator

from app.models.job import EmploymentType


class JobCreate(BaseModel):
    """Payload for POST /jobs."""
    title: str = Field(min_length=1, max_length=255)
    description: str = Field(min_length=1)
    location: str | None = None
    employment_type: EmploymentType = EmploymentType.FULL_TIME
    salary_min: int | None = Field(default=None, ge=0)
    salary_max: int | None = Field(default=None, ge=0)

    @model_validator(mode="after")
    def validate_salary_range(self):
        """If both salaries are provided, min must be <= max."""
        if self.salary_min is not None and self.salary_max is not None:
            if self.salary_min > self.salary_max:
                raise ValueError("salary_min cannot be greater than salary_max")
        return self


class JobRead(BaseModel):
    """Public job info."""
    id: int
    company_id: int
    title: str
    description: str
    location: str | None
    employment_type: EmploymentType
    salary_min: int | None
    salary_max: int | None
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}