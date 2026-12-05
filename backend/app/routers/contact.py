from fastapi import APIRouter, BackgroundTasks, Depends, Request, status
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..emailer import send_notification
from ..limiter import limiter
from ..models import Message
from ..schemas import ContactIn

router = APIRouter(tags=["contact"])


@router.post("/contact", status_code=status.HTTP_201_CREATED)
@limiter.limit(settings.contact_rate_limit_burst)
@limiter.limit(settings.contact_rate_limit_hour)
def send_contact(
    request: Request,  # required by slowapi
    payload: ContactIn,
    background: BackgroundTasks,
    db: Session = Depends(get_db),
):
    # Bots fill the hidden field. Pretend it worked and drop the message.
    if payload.website:
        return {"ok": True}

    db.add(Message(name=payload.name, email=payload.email, body=payload.message))
    db.commit()
    background.add_task(send_notification, payload.name, payload.email, payload.message)
    return {"ok": True}
