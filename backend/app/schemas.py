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


class LinkIn(BaseModel):
    label: str = Field(min_length=1, max_length=40)
    url: str = Field(min_length=1, max_length=300)


class ProfileIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    title: str = Field(min_length=1, max_length=160)
    location: str = Field(min_length=1, max_length=120)
    email: EmailStr
    summary: str = Field(min_length=1, max_length=1000)
    about: str = Field(min_length=1, max_length=1000)
    bio_long: list[str] = Field(default_factory=list, max_length=20)
    links: list[LinkIn] = Field(default_factory=list, max_length=20)


class ProfileOut(ProfileIn):
    model_config = ConfigDict(from_attributes=True)
    id: int


class StatIn(BaseModel):
    value: str = Field(min_length=1, max_length=60)
    label: str = Field(min_length=1, max_length=160)
    position: int = 100


class StatOut(StatIn):
    model_config = ConfigDict(from_attributes=True)
    id: int


class SkillGroupIn(BaseModel):
    group: str = Field(min_length=1, max_length=80)
    items: list[str] = Field(default_factory=list, max_length=40)
    position: int = 100


class SkillGroupOut(SkillGroupIn):
    model_config = ConfigDict(from_attributes=True)
    id: int


class StageIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    when: str = Field(min_length=1, max_length=80)
    position: int = 100


class StageOut(StageIn):
    model_config = ConfigDict(from_attributes=True)
    id: int


class JobIn(BaseModel):
    stage_id: int
    label: str = Field(min_length=1, max_length=160)
    status: str = Field(default="passed", pattern=r"^(passed|running|pending)$")
    title: str = Field(min_length=1, max_length=160)
    meta: str = Field(min_length=1, max_length=300)
    tags: list[str] = Field(default_factory=list, max_length=12)
    bullets: list[str] = Field(default_factory=list, max_length=20)
    position: int = 100


class JobOut(JobIn):
    model_config = ConfigDict(from_attributes=True)
    id: int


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


class PhotoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    slot: str
    filename: str
    content_type: str
    is_active: bool
    uploaded_at: datetime
