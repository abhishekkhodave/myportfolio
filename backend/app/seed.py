import json

from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import settings
from .models import Job, Photo, Profile, SkillGroup, Stage, Stat, Project

STARTER_PROJECTS = [
    {
        "title": "Real-Time Order Processing & Inventory Management System",
        "summary": (
            "An event-driven microservices application for orders, inventory, payments, and "
            "notifications. Apache Kafka coordinates services; Spring Boot APIs use JWT "
            "authentication and role-based authorization; the system uses MySQL, Docker, "
            "Kubernetes, Spring Cloud, and Spring AI."
        ),
        "tags": ["Java", "Spring Boot", "Apache Kafka", "MySQL", "Docker", "Kubernetes", "Spring AI"],
        "position": 10,
    },
]


def seed_projects(db: Session) -> None:
    """Add starter projects on first run only, so later edits and deletes stick."""
    if db.scalar(select(Project.id).limit(1)) is not None:
        return
    db.add_all(Project(**item) for item in STARTER_PROJECTS)
    db.commit()


def seed_profile_from_json(db: Session) -> None:
    """Seed new databases and migrate the previous portfolio owner once."""
    profile = db.get(Profile, 1)
    path = settings.content_dir / "profile.json"
    if not path.is_file():
        return
    data = json.loads(path.read_text(encoding="utf-8"))

    if profile is not None and profile.name == "Suraj Zagade":
        if any(link.get("label") == "Phone" for link in profile.links or []):
            links = [link for link in profile.links if link.get("label") != "Phone"]
            instagram = next(
                (link for link in data.get("links", []) if link.get("label") == "Instagram"),
                None,
            )
            if instagram and not any(link.get("label") == "Instagram" for link in links):
                links.append(instagram)
            profile.links = links
            db.commit()
        return

    if profile is not None and profile.name != "Abhishek Khodave":
        return

    if profile is None:
        profile = Profile(id=1)
        db.add(profile)

    profile.name = data.get("name", "")
    profile.title = data.get("title", "")
    profile.location = data.get("location", "")
    profile.email = data.get("email", "")
    profile.summary = data.get("summary", "")
    profile.about = data.get("about", "")
    profile.bio_long = data.get("bio_long", [])
    profile.links = data.get("links", [])

    for model in (Stat, SkillGroup, Stage, Project):
        for row in db.scalars(select(model)).all():
            db.delete(row)
    for photo in db.scalars(select(Photo).where(Photo.is_active.is_(True))).all():
        photo.is_active = False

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
