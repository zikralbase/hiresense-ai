from datetime import datetime
from pydantic import BaseModel

class ResumeRead(BaseModel):
    id: int
    user_id: int
    job_id: int
    file_path: str
    original_filename: str
    created_at: datetime

    model_config = {"from_attributes": True}