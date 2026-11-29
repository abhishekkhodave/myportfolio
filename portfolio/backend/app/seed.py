from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import Project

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
