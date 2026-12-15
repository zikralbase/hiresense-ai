from datetime import datetime
from pydantic import BaseModel


class InterviewStart(BaseModel):
    job_id: int


class MessageCreate(BaseModel):
    content: str


class MessageRead(BaseModel):
    id: int
    role: str
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}


class InterviewRead(BaseModel):
    id: int
    candidate_id: int
    job_id: int
    status: str
    final_report: str | None
    created_at: datetime
    messages: list[MessageRead] = []

    model_config = {"from_attributes": True}


class InterviewStartResponse(BaseModel):
    session: InterviewRead