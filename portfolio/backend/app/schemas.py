from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

URL_PATTERN = r"^https?://\S+$"


class ContactIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    message: str = Field(min_length=10, max_length=2000)
    # Honeypot: real visitors never see or fill this field.
    website: str = Field(default="", max_length=200)

    @field_validator("name")
    @classmethod
    def single_line_name(cls, value: str) -> str:
        return " ".join(value.split())


class ProjectIn(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    summary: str = Field(min_length=1, max_length=1000)
    tags: list[str] = Field(default_factory=list, max_length=12)
    repo_url: str | None = Field(default=None, pattern=URL_PATTERN, max_length=300)
    live_url: str | None = Field(default=None, pattern=URL_PATTERN, max_length=300)
    position: int = 100


class ProjectOut(ProjectIn):
    model_config = ConfigDict(from_attributes=True)
    id: int


class MessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    body: str
    created_at: datetime
