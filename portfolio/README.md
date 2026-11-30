# Portfolio: FastAPI + React

A portfolio site with a career pipeline timeline and a bento-style toolbox.

```
backend/   FastAPI API (SQLite, rate limiting, email, admin routes)
frontend/  React + Vite app, served by Nginx in production
docker-compose.yml
```

## Your content lives in one folder

`backend/app/content/`

| File | What it does |
| --- | --- |
| `profile.json` | All text on the site: summary, career pipeline, skills, stats, links |
| `resume.pdf` | Served by the Download resume button |
| `profile.jpg` | **Add your photo here** (`.jpg`, `.jpeg`, `.png` or `.webp`, named `profile`). Until then the site shows your initials. |

Edit `profile.json`, save, and refresh. With Docker the folder is mounted read-only, so no rebuild is needed.
In `profile.json`, each job's `status` is `passed` or `running`. Add your LinkedIn and GitHub under `links`
(`{ "label": "GitHub", "url": "https://github.com/you" }`).

## Run locally

Backend:

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
ADMIN_TOKEN=change-me uvicorn app.main:app --reload --port 8000
```

Frontend (second terminal):

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173, /api is proxied to port 8000
```

API docs: http://localhost:8000/api/docs (use the Authorize button with your admin token).

## Add projects later (admin routes)

Send your token in the `X-Admin-Token` header.

```bash
# add
curl -X POST https://YOUR_DOMAIN/api/admin/projects \
  -H "X-Admin-Token: $ADMIN_TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"My app","summary":"What it does","tags":["FastAPI","React"],"repo_url":"https://github.com/you/app","position":30}'

# edit (PUT replaces the whole project), delete, and read messages
curl -X PUT    https://YOUR_DOMAIN/api/admin/projects/3 -H "X-Admin-Token: $ADMIN_TOKEN" -H "Content-Type: application/json" -d '{...}'
curl -X DELETE https://YOUR_DOMAIN/api/admin/projects/3 -H "X-Admin-Token: $ADMIN_TOKEN"
curl https://YOUR_DOMAIN/api/admin/messages -H "X-Admin-Token: $ADMIN_TOKEN"
```

Projects are sorted by `position` (lowest first). Your two Honda/YAML projects are added on first start only; delete or edit them freely.

## Contact form and email

Messages are always saved in the database. To receive email notifications, copy `.env.example` to `.env` and set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `NOTIFY_TO`. `SMTP_FROM` is optional and defaults to `SMTP_USER`. With Gmail, turn on 2-step verification and create an App Password for `SMTP_PASSWORD`; do not use your regular account password.
Without valid SMTP settings, messages are still saved in the database, but no notification email is sent. Restart the backend after changing the environment settings.
Limits: 2 per minute and 5 per hour per visitor IP, plus a hidden honeypot field for bots.

## Deploy on AWS EC2

1. Launch an Ubuntu EC2 instance. In its security group, allow ports 22 (your IP only), 80 and 443.
2. Install Docker: `curl -fsSL https://get.docker.com | sudo sh && sudo usermod -aG docker $USER` (log out and back in).
3. Copy the project to the server (git clone or `scp`), then:
   ```bash
   cp .env.example .env && nano .env      # set ADMIN_TOKEN and SMTP values
   docker compose up -d --build
   ```
4. Open `http://<EC2 public IP>`. Only Nginx (port 80) is exposed; the API is reachable only through it.
5. For HTTPS, point your domain at the instance and put Caddy or Certbot in front of the `web` service.
   Do this before sharing the admin token over the network.

Update later with `git pull && docker compose up -d --build`.
The `portfolio-data` volume keeps messages and projects across rebuilds.
