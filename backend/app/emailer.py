import logging
import smtplib
from email.message import EmailMessage

from .config import settings

log = logging.getLogger("portfolio.email")


def send_notification(name: str, email: str, message: str) -> None:
    """Email the site owner about a new contact message.

    Runs as a background task: a failure is logged, never shown to the visitor.
    The message is already saved in the database, so nothing is lost.
    """
    if not settings.smtp_configured:
        log.warning("SMTP is not configured; message from %s was saved but not emailed", email)
        return

    msg = EmailMessage()
    msg["Subject"] = f"Portfolio message from {name[:60]}"
    msg["From"] = settings.smtp_from
    msg["To"] = settings.notify_to
    msg["Reply-To"] = email
    msg.set_content(f"Name: {name}\nEmail: {email}\n\n{message}")

    try:
        if settings.smtp_port == 465:
            with smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port, timeout=15) as smtp:
                smtp.login(settings.smtp_user, settings.smtp_password)
                smtp.send_message(msg)
        else:
            with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as smtp:
                smtp.starttls()
                smtp.login(settings.smtp_user, settings.smtp_password)
                smtp.send_message(msg)
    except Exception:
        log.exception("Could not send notification email")
