import uuid

from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import Job, Message, Photo, Profile, Project, SkillGroup, Stage, Stat
from ..schemas import (
    JobIn,
    JobOut,
    MessageOut,
    PhotoOut,
    ProfileIn,
    ProfileOut,
    ProjectIn,
    ProjectOut,
    SkillGroupIn,
    SkillGroupOut,
    StageIn,
    StageOut,
    StatIn,
    StatOut,
)
from ..security import require_admin

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])

PHOTO_SLOTS = ("hero", "about")
ALLOWED_PHOTO_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_PHOTO_BYTES = 8 * 1024 * 1024
MAX_RESUME_BYTES = 10 * 1024 * 1024


def _get_or_404(db: Session, model, row_id: int, label: str):
    row = db.get(model, row_id)
    if row is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"{label} not found")
    return row


# ---------- Profile (single row) ----------

@router.get("/profile", response_model=ProfileOut)
def get_profile(db: Session = Depends(get_db)):
    row = db.get(Profile, 1)
    if row is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Profile is not set up yet")
    return row


@router.put("/profile", response_model=ProfileOut)
def update_profile(payload: ProfileIn, db: Session = Depends(get_db)):
    row = db.get(Profile, 1)
    data = payload.model_dump()
    data["links"] = [link for link in data["links"]]  # plain dicts, JSON column
    if row is None:
        row = Profile(id=1, **data)
        db.add(row)
    else:
        for key, value in data.items():
            setattr(row, key, value)
    db.commit()
    db.refresh(row)
    return row


# ---------- Stats ----------

@router.get("/stats", response_model=list[StatOut])
def list_stats(db: Session = Depends(get_db)):
    return db.scalars(select(Stat).order_by(Stat.position, Stat.id)).all()


@router.post("/stats", response_model=StatOut, status_code=status.HTTP_201_CREATED)
def create_stat(payload: StatIn, db: Session = Depends(get_db)):
    stat = Stat(**payload.model_dump())
    db.add(stat)
    db.commit()
    return stat


@router.put("/stats/{stat_id}", response_model=StatOut)
def update_stat(stat_id: int, payload: StatIn, db: Session = Depends(get_db)):
    stat = _get_or_404(db, Stat, stat_id, "Stat")
    for key, value in payload.model_dump().items():
        setattr(stat, key, value)
    db.commit()
    return stat


@router.delete("/stats/{stat_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_stat(stat_id: int, db: Session = Depends(get_db)):
    db.delete(_get_or_404(db, Stat, stat_id, "Stat"))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------- Skill groups ----------

@router.get("/skills", response_model=list[SkillGroupOut])
def list_skill_groups(db: Session = Depends(get_db)):
    return db.scalars(select(SkillGroup).order_by(SkillGroup.position, SkillGroup.id)).all()


@router.post("/skills", response_model=SkillGroupOut, status_code=status.HTTP_201_CREATED)
def create_skill_group(payload: SkillGroupIn, db: Session = Depends(get_db)):
    group = SkillGroup(**payload.model_dump())
    db.add(group)
    db.commit()
    return group


@router.put("/skills/{group_id}", response_model=SkillGroupOut)
def update_skill_group(group_id: int, payload: SkillGroupIn, db: Session = Depends(get_db)):
    group = _get_or_404(db, SkillGroup, group_id, "Skill group")
    for key, value in payload.model_dump().items():
        setattr(group, key, value)
    db.commit()
    return group


@router.delete("/skills/{group_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_skill_group(group_id: int, db: Session = Depends(get_db)):
    db.delete(_get_or_404(db, SkillGroup, group_id, "Skill group"))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------- Career stages ----------

@router.get("/stages", response_model=list[StageOut])
def list_stages(db: Session = Depends(get_db)):
    return db.scalars(select(Stage).order_by(Stage.position, Stage.id)).all()


@router.post("/stages", response_model=StageOut, status_code=status.HTTP_201_CREATED)
def create_stage(payload: StageIn, db: Session = Depends(get_db)):
    stage = Stage(**payload.model_dump())
    db.add(stage)
    db.commit()
    return stage


@router.put("/stages/{stage_id}", response_model=StageOut)
def update_stage(stage_id: int, payload: StageIn, db: Session = Depends(get_db)):
    stage = _get_or_404(db, Stage, stage_id, "Stage")
    for key, value in payload.model_dump().items():
        setattr(stage, key, value)
    db.commit()
    return stage


@router.delete("/stages/{stage_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_stage(stage_id: int, db: Session = Depends(get_db)):
    # cascade="all, delete-orphan" on Stage.jobs (models.py) takes its jobs with it.
    db.delete(_get_or_404(db, Stage, stage_id, "Stage"))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------- Jobs (nested under a stage) ----------

@router.get("/jobs", response_model=list[JobOut])
def list_jobs(db: Session = Depends(get_db)):
    return db.scalars(select(Job).order_by(Job.stage_id, Job.position, Job.id)).all()


@router.post("/jobs", response_model=JobOut, status_code=status.HTTP_201_CREATED)
def create_job(payload: JobIn, db: Session = Depends(get_db)):
    _get_or_404(db, Stage, payload.stage_id, "Stage")  # 404 early if stage_id is bogus
    job = Job(**payload.model_dump())
    db.add(job)
    db.commit()
    return job


@router.put("/jobs/{job_id}", response_model=JobOut)
def update_job(job_id: int, payload: JobIn, db: Session = Depends(get_db)):
    job = _get_or_404(db, Job, job_id, "Job")
    _get_or_404(db, Stage, payload.stage_id, "Stage")
    for key, value in payload.model_dump().items():
        setattr(job, key, value)
    db.commit()
    return job


@router.delete("/jobs/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(job_id: int, db: Session = Depends(get_db)):
    db.delete(_get_or_404(db, Job, job_id, "Job"))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------- Projects ----------

@router.get("/projects", response_model=list[ProjectOut])
def list_projects_admin(db: Session = Depends(get_db)):
    return db.scalars(select(Project).order_by(Project.position, Project.id)).all()


@router.post("/projects", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def create_project(payload: ProjectIn, db: Session = Depends(get_db)):
    project = Project(**payload.model_dump())
    db.add(project)
    db.commit()
    return project


@router.put("/projects/{project_id}", response_model=ProjectOut)
def update_project(project_id: int, payload: ProjectIn, db: Session = Depends(get_db)):
    project = _get_or_404(db, Project, project_id, "Project")
    for key, value in payload.model_dump().items():
        setattr(project, key, value)
    db.commit()
    return project


@router.delete("/projects/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(project_id: int, db: Session = Depends(get_db)):
    db.delete(_get_or_404(db, Project, project_id, "Project"))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------- Contact messages ----------

@router.get("/messages", response_model=list[MessageOut])
def list_messages(db: Session = Depends(get_db)):
    return db.scalars(select(Message).order_by(Message.created_at.desc())).all()


@router.delete("/messages/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_message(message_id: int, db: Session = Depends(get_db)):
    db.delete(_get_or_404(db, Message, message_id, "Message"))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------- Photos (hero + about, independent per-slot history) ----------

def _validate_slot(slot: str) -> None:
    if slot not in PHOTO_SLOTS:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"slot must be one of {PHOTO_SLOTS}")


def _get_photo_or_404(db: Session, photo_id: int) -> Photo:
    photo = db.get(Photo, photo_id)
    if photo is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Photo not found")
    return photo


@router.get("/photos", response_model=list[PhotoOut])
def list_photos(slot: str | None = None, db: Session = Depends(get_db)):
    stmt = select(Photo).order_by(Photo.slot, Photo.uploaded_at.desc())
    if slot is not None:
        _validate_slot(slot)
        stmt = stmt.where(Photo.slot == slot)
    return db.scalars(stmt).all()


@router.post("/photos", response_model=PhotoOut, status_code=status.HTTP_201_CREATED)
async def upload_photo(slot: str, file: UploadFile = File(...), db: Session = Depends(get_db)):
    _validate_slot(slot)
    if file.content_type not in ALLOWED_PHOTO_TYPES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Only JPEG, PNG or WEBP images are accepted")

    body = await file.read()
    if len(body) > MAX_PHOTO_BYTES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Image must be 8 MB or smaller")

    # Every upload is kept (history) rather than overwriting the previous
    # file, so a disk name collision is never possible and old uploads
    # stay selectable later — random prefix instead of the Photo.id
    # because that id doesn't exist until after the DB insert below.
    stored_name = f"{uuid.uuid4().hex}_{file.filename}"
    (settings.photos_dir / stored_name).write_bytes(body)

    # New upload becomes the active one for its slot immediately — that
    # is the point of uploading a new photo. The previous active upload
    # for this slot is demoted (not deleted) so it is still pickable later.
    db.execute(
        Photo.__table__.update().where(Photo.slot == slot).values(is_active=False)
    )
    photo = Photo(slot=slot, filename=stored_name, content_type=file.content_type, is_active=True)
    db.add(photo)
    db.commit()
    return photo


@router.get("/photos/{photo_id}/file")
def get_photo_file(photo_id: int, db: Session = Depends(get_db)):
    # Admin-gated raw bytes, used only so the gallery can show thumbnails
    # of old/inactive uploads too — the public /api/profile/photo/{slot}
    # route only ever serves the active one.
    photo = _get_photo_or_404(db, photo_id)
    path = settings.photos_dir / photo.filename
    if not path.is_file():
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Photo file missing on disk")
    return FileResponse(path, media_type=photo.content_type)


@router.put("/photos/{photo_id}/activate", response_model=PhotoOut)
def activate_photo(photo_id: int, db: Session = Depends(get_db)):
    photo = _get_photo_or_404(db, photo_id)
    db.execute(
        Photo.__table__.update().where(Photo.slot == photo.slot).values(is_active=False)
    )
    photo.is_active = True
    db.commit()
    return photo


@router.delete("/photos/{photo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_photo(photo_id: int, db: Session = Depends(get_db)):
    photo = _get_photo_or_404(db, photo_id)
    path = settings.photos_dir / photo.filename
    path.unlink(missing_ok=True)
    db.delete(photo)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/resume")
async def upload_resume(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Upload a PDF file")

    body = await file.read(MAX_RESUME_BYTES + 1)
    if len(body) > MAX_RESUME_BYTES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Resume must be 10 MB or smaller")
    if not body.startswith(b"%PDF-"):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "The uploaded file is not a valid PDF")

    temporary_path = settings.resume_path.with_name(f".{uuid.uuid4().hex}.tmp")
    try:
        temporary_path.write_bytes(body)
        temporary_path.replace(settings.resume_path)
    finally:
        temporary_path.unlink(missing_ok=True)

    return {"message": "Resume replaced successfully"}
