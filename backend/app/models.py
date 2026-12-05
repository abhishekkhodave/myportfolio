from datetime import datetime, timezone

from sqlalchemy import JSON, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


def _now() -> datetime:
    return datetime.now(timezone.utc)


class Profile(Base):
    """Single-row table (id is always 1) for the site owner's own details —
    the one-off fields that used to live in profile.json. Everything that
    is itself a *list* of editable entries (stats/skills/stages/jobs) gets
    its own table below instead, so each entry can be added/edited/deleted
    independently through the admin API."""

    __tablename__ = "profile"

    id: Mapped[int] = mapped_column(primary_key=True, default=1)
    name: Mapped[str] = mapped_column(String(120))
    title: Mapped[str] = mapped_column(String(160))
    location: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(254))
    summary: Mapped[str] = mapped_column(Text)
    about: Mapped[str] = mapped_column(Text)
    bio_long: Mapped[list] = mapped_column(JSON, default=list)
    links: Mapped[list] = mapped_column(JSON, default=list)


class Stat(Base):
    __tablename__ = "stats"

    id: Mapped[int] = mapped_column(primary_key=True)
    value: Mapped[str] = mapped_column(String(60))
    label: Mapped[str] = mapped_column(String(160))
    position: Mapped[int] = mapped_column(Integer, default=100)


class SkillGroup(Base):
    __tablename__ = "skill_groups"

    id: Mapped[int] = mapped_column(primary_key=True)
    group: Mapped[str] = mapped_column(String(80))
    items: Mapped[list] = mapped_column(JSON, default=list)
    position: Mapped[int] = mapped_column(Integer, default=100)


class Stage(Base):
    __tablename__ = "stages"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    when: Mapped[str] = mapped_column(String(80))
    position: Mapped[int] = mapped_column(Integer, default=100)

    jobs: Mapped[list["Job"]] = relationship(
        back_populates="stage", order_by="Job.position", cascade="all, delete-orphan",
    )


class Job(Base):
    __tablename__ = "jobs"

    id: Mapped[int] = mapped_column(primary_key=True)
    stage_id: Mapped[int] = mapped_column(ForeignKey("stages.id"))
    label: Mapped[str] = mapped_column(String(160))
    status: Mapped[str] = mapped_column(String(20), default="passed")
    title: Mapped[str] = mapped_column(String(160))
    meta: Mapped[str] = mapped_column(String(300))
    tags: Mapped[list] = mapped_column(JSON, default=list)
    bullets: Mapped[list] = mapped_column(JSON, default=list)
    position: Mapped[int] = mapped_column(Integer, default=100)

    stage: Mapped["Stage"] = relationship(back_populates="jobs")


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(120))
    summary: Mapped[str] = mapped_column(Text)
    tags: Mapped[list] = mapped_column(JSON, default=list)
    repo_url: Mapped[str | None] = mapped_column(String(300), nullable=True)
    live_url: Mapped[str | None] = mapped_column(String(300), nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=100)


class Message(Base):
    __tablename__ = "messages"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(80))
    email: Mapped[str] = mapped_column(String(254))
    body: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_now)


class Photo(Base):
    """One row per uploaded image file (the file itself lives in
    settings.photos_dir, named '<id>_<original filename>'). `slot` is
    which spot on the site it's for ('hero' or 'about' — those sections
    are shown on different pages so each gets its own independent
    picture and its own active selection). Every upload for a slot is
    kept as history; `is_active` marks the one currently shown there, so
    admin can switch back to an older upload instead of only ever adding
    new ones, and can delete any upload (active or not) it no longer
    wants."""

    __tablename__ = "photos"

    id: Mapped[int] = mapped_column(primary_key=True)
    slot: Mapped[str] = mapped_column(String(20))
    filename: Mapped[str] = mapped_column(String(300))
    content_type: Mapped[str] = mapped_column(String(100))
    is_active: Mapped[bool] = mapped_column(default=False)
    uploaded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_now)
