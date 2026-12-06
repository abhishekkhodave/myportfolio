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
| `resume.pdf` | Bundled fallback served by the Download resume button until replaced in Admin |
| `profile.jpg` | **Add your photo here** (`.jpg`, `.jpeg`, `.png` or `.webp`, named `profile`). Until then the site shows your initials. |

Edit `profile.json`, save, and refresh. With Docker the folder is mounted read-only, so no rebuild is needed.
In `profile.json`, each job's `status` is `passed` or `running`. Add your LinkedIn and GitHub under `links`
(`{ "label": "GitHub", "url": "https://github.com/you" }`).

## Run locally

Use three PowerShell terminals from the project directory.

Backend (first terminal):

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:ADMIN_TOKEN = "replace-with-a-long-random-secret"
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Public frontend (second terminal):

```powershell
cd frontend
npm ci
npm run dev
```

Admin app (third terminal):

```powershell
cd admin
npm ci
npm run dev
```

Open the public site at http://localhost:5173 and the admin app at http://localhost:5174.
Sign in to the admin app with the `ADMIN_TOKEN` set in the backend terminal. API docs are at
http://localhost:8000/api/docs.

## Deploy the public frontend on Render

Create a Render Static Site connected to this repository and branch. Set the root directory to
`frontend`, the build command to `npm ci && npm run build`, and the publish directory to `dist`.
Add this environment variable to the Static Site (replace the value if your backend URL changes):

```text
VITE_API_BASE_URL=https://myportfolio-mr38.onrender.com
```

In the backend's Render environment settings, set `CORS_ORIGINS` to the frontend's exact Render
origins (no trailing slashes), for example:

```text
CORS_ORIGINS=https://suraj-zagade-portfolio.onrender.com,https://suraj-zagade-admin.onrender.com
```

To deploy the admin app, create a second Render Static Site with root directory `admin`, build
command `npm ci && npm run build`, and publish directory `dist`. Set these build environment
variables, using the actual public-site URL Render assigned:

```text
VITE_API_BASE_URL=https://myportfolio-mr38.onrender.com
VITE_PUBLIC_SITE_URL=https://suraj-zagade-portfolio.onrender.com
```

Set `CORS_ORIGINS` on the backend to both exact site origins, separated by a comma. Keep
`ADMIN_TOKEN` only in the backend's environment settings; never set it as a `VITE_` variable. The
admin API requires this token, but a Static Site does not use the additional Nginx Basic Auth gate
configured by Docker Compose.

In Admin → Resume, upload a PDF (up to 10 MB) to replace the current downloadable resume. The
backend writes it to `RESUME_PATH` and serves that file from `/api/resume`; the bundled
`backend/app/content/resume.pdf` remains the fallback. Docker Compose stores uploads in its
persistent `portfolio-data` volume. For Render, set `RESUME_PATH` to a file on a persistent disk
(for example `/var/data/resume.pdf`, with the disk mounted at `/var/data`) if uploads must survive
service restarts and redeploys. Without persistent storage, runtime uploads can be lost.

On the first backend startup with the previous `Abhishek Khodave` profile still in the database,
the backend replaces the profile, skills, stats, career timeline, and starter project with the new
resume content while preserving contact messages. Existing uploaded photos are kept but
deactivated; upload Suraj's photo through the admin app when it is ready.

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

Projects are sorted by `position` (lowest first). The resume-based order-processing project is
added on first start only; edit or delete it through the admin app.

## Contact form and email

Messages are always saved in the database. To receive email notifications, copy `.env.example` to `.env` and set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `NOTIFY_TO`. `SMTP_FROM` is optional and defaults to `SMTP_USER`. With Gmail, turn on 2-step verification and create an App Password for `SMTP_PASSWORD`; do not use your regular account password.
Without valid SMTP settings, messages are still saved in the database, but no notification email is sent. Restart the backend after changing the environment settings.
Limits: 2 per minute and 5 per hour per visitor IP, plus a hidden honeypot field for bots.

## Deploy on AWS EC2

1. Launch an Ubuntu EC2 instance. In its security group, allow ports 22 (your IP only), 80 and 443.
2. Install Docker: `curl -fsSL https://get.docker.com | sudo sh && sudo usermod -aG docker $USER` (log out and back in).
3. Copy the project to the server (git clone or `scp`), then:
   ```bash
   cp .env.example .env && nano .env      # set ADMIN_TOKEN and admin Basic Auth credentials
   docker compose up -d --build
   ```
   Set `ADMIN_TOKEN`, `ADMIN_BASIC_USER`, and `ADMIN_BASIC_PASSWORD` in `.env`.
   SMTP settings are optional; configure them only if you want contact-form email notifications.
4. Open `http://<EC2 public IP>`. Only Nginx (port 80) is exposed; the API is reachable only through it.
5. The admin app is also published on port 8081; restrict it at the firewall or put it behind a reverse proxy.
   For HTTPS, point your domain at the instance and put Caddy or Certbot in front of the `web` service.
   Do this before sharing the admin token over the network.

Update later with `git pull && docker compose up -d --build`.
The `portfolio-data` volume keeps messages and projects across rebuilds.
