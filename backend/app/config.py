import os
from pathlib import Path


def _csv(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


class Settings:
    def __init__(self) -> None:
        env = os.environ.get
        self.content_dir = Path(env("CONTENT_DIR", Path(__file__).parent / "content"))
        # content_dir is mounted read-only in Docker; runtime uploads live
        # separately so they can be replaced without changing source assets.
        self.photos_dir = Path(env("PHOTOS_DIR", Path(__file__).parent.parent / "data" / "photos"))
        self.photos_dir.mkdir(parents=True, exist_ok=True)
        self.resume_path = Path(env("RESUME_PATH", Path(__file__).parent.parent / "data" / "resume.pdf"))
        self.resume_path.parent.mkdir(parents=True, exist_ok=True)
        self.database_url = env("DATABASE_URL", "sqlite:///./data/portfolio.db")
        self.cors_origins = _csv(env("CORS_ORIGINS", "http://localhost:5173"))

        # Admin routes stay disabled until ADMIN_TOKEN is set.
        self.admin_token = env("ADMIN_TOKEN", "")

        # Rate limits (slowapi syntax, e.g. "5/hour").
        self.default_rate_limit = env("DEFAULT_RATE_LIMIT", "120/minute")
        self.contact_rate_limit_hour = env("CONTACT_RATE_LIMIT", "5/hour")
        self.contact_rate_limit_burst = env("CONTACT_RATE_LIMIT_BURST", "2/minute")

        # Email notifications for the contact form.
        self.smtp_host = env("SMTP_HOST", "")
        self.smtp_port = int(env("SMTP_PORT", "587"))
        self.smtp_user = env("SMTP_USER", "")
        self.smtp_password = env("SMTP_PASSWORD", "")
        self.smtp_from = env("SMTP_FROM", "") or self.smtp_user
        self.notify_to = env("NOTIFY_TO", "") or self.smtp_user

    @property
    def smtp_configured(self) -> bool:
        return bool(self.smtp_host and self.smtp_user and self.smtp_password and self.notify_to)


settings = Settings()
