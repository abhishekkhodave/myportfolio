import json

from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import settings
from .models import Job, Profile, SkillGroup, Stage, Stat, Project

STARTER_PROJECTS = [
    {
        "title": "Honda CI/CD Dashboard",
        "summary": (
            "A production Angular dashboard that shows GitHub-triggered CI/CD workflow runs and "
            "live job statuses for Honda engineering teams, backed by Spring Boot REST APIs. "
            "Delivered with a 4.99/5.00 client satisfaction score."
        ),
        "tags": ["Spring Boot", "Angular", "RxJS", "REST APIs"],
        "position": 10,
    },
    {
        "title": "YAML Editor",
        "summary": (
            "A standalone web editor to upload, create, modify and validate YAML configuration "
            "files, with tag auto-completion, Japanese translation (Angular i18n), and "
            "Docker + Nginx deployment on AWS EC2."
        ),
        "tags": ["Spring Boot", "Angular", "TypeScript", "Docker", "Nginx"],
        "position": 20,
    },
]


def seed_projects(db: Session) -> None:
    """Add starter projects on first run only, so later edits and deletes stick."""
    if db.scalar(select(Project.id).limit(1)) is not None:
        return
    db.add_all(Project(**item) for item in STARTER_PROJECTS)
    db.commit()


def seed_profile_from_json(db: Session) -> None:
    """One-time migration: the site's own details (name/bio/stats/skills/
    career stages) used to live only in content/profile.json, hand-edited
    on disk. The admin app now edits these as database rows instead, same
    as projects/messages already were — so on first run (profile table
    still empty) copy whatever profile.json currently holds into the new
    tables, then leave it alone. Later runs are a no-op: once a Profile
    row exists, this file is never consulted again, so admin edits always
    stick instead of being overwritten on the next restart."""
    if db.scalar(select(Profile.id).limit(1)) is not None:
        return

    path = settings.content_dir / "profile.json"
    if not path.is_file():
        return
    data = json.loads(path.read_text(encoding="utf-8"))

    db.add(Profile(
        id=1,
        name=data.get("name", ""),
        title=data.get("title", ""),
        location=data.get("location", ""),
        email=data.get("email", ""),
        summary=data.get("summary", ""),
        about=data.get("about", ""),
        bio_long=data.get("bio_long", []),
        links=data.get("links", []),
    ))

    for index, stat in enumerate(data.get("stats", [])):
        db.add(Stat(value=stat["value"], label=stat["label"], position=(index + 1) * 10))

    for index, group in enumerate(data.get("skills", [])):
        db.add(SkillGroup(group=group["group"], items=group.get("items", []), position=(index + 1) * 10))

    for stage_index, stage in enumerate(data.get("stages", [])):
        stage_row = Stage(name=stage["name"], when=stage["when"], position=(stage_index + 1) * 10)
        db.add(stage_row)
        db.flush()  # assigns stage_row.id, needed by the jobs below
        for job_index, job in enumerate(stage.get("jobs", [])):
            db.add(Job(
                stage_id=stage_row.id,
                label=job["label"],
                status=job.get("status", "passed"),
                title=job["title"],
                meta=job["meta"],
                tags=job.get("tags", []),
                bullets=job.get("bullets", []),
                position=(job_index + 1) * 10,
            ))

    db.commit()
