from datetime import datetime
from pydantic import BaseModel, HttpUrl

class LinkCreate(BaseModel):
    url: HttpUrl

class LinkOut(BaseModel):
    id: int
    code: str
    original_url: str
    created_at: datetime
    click_count: int

    class Config:
        from_attributes = True

class LinkStats(BaseModel):
    code: str
    original_url: str
    created_at: datetime
    click_count: int
    last_clicked: datetime | None