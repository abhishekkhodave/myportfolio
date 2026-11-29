import json
import mimetypes

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from ..config import settings

router = APIRouter(tags=["site"])

PHOTO_NAMES = ("profile.jpg", "profile.jpeg", "profile.png", "profile.webp")
RESUME_FILENAME = "Abhishek_Khodave_Resume.pdf"


def _photo_path():
    return next((p for n in PHOTO_NAMES if (p := settings.content_dir / n).is_file()), None)


@router.get("/health")
def health():
    return {"status": "ok"}


@router.get("/profile")
def profile():
    path = settings.content_dir / "profile.json"
    if not path.is_file():
        raise HTTPException(404, "profile.json is missing")
    data = json.loads(path.read_text(encoding="utf-8"))
    data["has_photo"] = _photo_path() is not None
    return data


@router.get("/profile/photo")
def profile_photo():
    path = _photo_path()
    if path is None:
        raise HTTPException(404, "No profile photo found")
    return FileResponse(path, media_type=mimetypes.guess_type(path.name)[0] or "image/jpeg")


@router.get("/resume")
def resume():
    path = settings.content_dir / "resume.pdf"
    if not path.is_file():
        raise HTTPException(404, "Resume not found")
    # Passing filename makes the browser download the file instead of opening it.
    return FileResponse(path, media_type="application/pdf", filename=RESUME_FILENAME)
