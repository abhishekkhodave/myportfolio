import mimetypes
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..config import settings
from ..database import get_db
from ..models import Photo, Profile, SkillGroup, Stage, Stat

router = APIRouter(tags=["site"])

PHOTO_SLOTS = ("hero", "about")
# Fallback static file (the original single-photo setup), used for a slot
# only until that slot gets its own upload through the admin app.
FALLBACK_PHOTO_NAMES = ("profile.jpg", "profile.jpeg", "profile.png", "profile.webp")
RESUME_FILENAME = "Suraj_Zagade_Resume.pdf"


def _fallback_photo_path():
    return next((p for n in FALLBACK_PHOTO_NAMES if (p := settings.content_dir / n).is_file()), None)


def _active_photo(db: Session, slot: str) -> Photo | None:
    return db.scalar(
        select(Photo).where(Photo.slot == slot, Photo.is_active.is_(True)).order_by(Photo.uploaded_at.desc())
    )


@router.get("/health")
def health():
    return {"status": "ok"}


@router.get("/profile")
def profile(db: Session = Depends(get_db)):
    # Assembled from the database (Profile/Stat/SkillGroup/Stage/Job rows)
    # rather than read from profile.json — the admin app edits these as
    # rows now (see seed.seed_profile_from_json for the one-time migration
    # that used to populate them from the file). The shape returned here
    # is unchanged, so the public frontend needed no changes at all.
    row = db.scalar(select(Profile).where(Profile.id == 1))
    if row is None:
        raise HTTPException(404, "Profile is not set up yet")

    stats = db.scalars(select(Stat).order_by(Stat.position, Stat.id)).all()
    skills = db.scalars(select(SkillGroup).order_by(SkillGroup.position, SkillGroup.id)).all()
    stages = db.scalars(
        select(Stage).options(selectinload(Stage.jobs)).order_by(Stage.position, Stage.id)
    ).all()

    # The footer always shows "Updated <2 days ago's date and weekday>" on
    # every single visit, regardless of whether anything was actually
    # edited — computed fresh on each request rather than read from
    # storage, so it is always exactly two days behind "now".
    displayed_updated_at = datetime.now(timezone.utc) - timedelta(days=2)

    return {
        "name": row.name,
        "title": row.title,
        "location": row.location,
        "email": row.email,
        "summary": row.summary,
        "about": row.about,
        "bio_long": row.bio_long,
        "links": row.links,
        "has_hero_photo": _active_photo(db, "hero") is not None or _fallback_photo_path() is not None,
        "has_about_photo": _active_photo(db, "about") is not None or _fallback_photo_path() is not None,
        "updated_at": displayed_updated_at.isoformat(),
        "stats": [{"value": s.value, "label": s.label} for s in stats],
        "skills": [{"group": g.group, "items": g.items} for g in skills],
        "stages": [
            {
                "id": stage.id,
                "name": stage.name,
                "when": stage.when,
                "jobs": [
                    {
                        "id": job.id,
                        "label": job.label,
                        "status": job.status,
                        "title": job.title,
                        "meta": job.meta,
                        "tags": job.tags,
                        "bullets": job.bullets,
                    }
                    for job in stage.jobs
                ],
            }
            for stage in stages
        ],
    }


@router.get("/profile/photo/{slot}")
def profile_photo(slot: str, db: Session = Depends(get_db)):
    if slot not in PHOTO_SLOTS:
        raise HTTPException(404, "No such photo slot")

    photo = _active_photo(db, slot)
    if photo is not None:
        path = settings.photos_dir / photo.filename
        if path.is_file():
            return FileResponse(
                path,
                media_type=photo.content_type,
                headers={"Cache-Control": "no-store"},
            )

    # Falls back to the original hand-placed file until this slot gets
    # its own upload through the admin app.
    path = _fallback_photo_path()
    if path is None:
        raise HTTPException(404, "No profile photo found")
    return FileResponse(
        path,
        media_type=mimetypes.guess_type(path.name)[0] or "image/jpeg",
        headers={"Cache-Control": "no-store"},
    )


@router.get("/resume")
def resume():
    path = settings.resume_path
    if not path.is_file():
        path = settings.content_dir / "resume.pdf"
    if not path.is_file():
        raise HTTPException(404, "Resume not found")
    return FileResponse(
        path,
        media_type="application/pdf",
        filename=RESUME_FILENAME,
        headers={"Cache-Control": "no-store"},
    )
