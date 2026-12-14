from datetime import datetime
from typing import Any
from pydantic import BaseModel

class ResumeRead(BaseModel):
    id: int
    user_id: int
    job_id: int
    file_path: str
    original_filename: str
    parsed_data: dict[str, Any] | None = None
    created_at: datetime

    model_config = {"from_attributes": True}