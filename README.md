# TaskFlow — Project Management SaaS

GitHub-dark styled project management tool. Organise work in Kanban boards, track tasks in list view, manage workspaces and teams, and monitor progress from a central dashboard.

## Features
- Kanban board with drag-and-drop columns (To Do / In Progress / In Review / Done)
- List view with priority filter and one-click completion toggle
- Workspaces with team members
- Projects with deadlines, emoji and status
- Task priority (Urgent / High / Medium / Low), due dates, assignees, tags, comments
- Dashboard: priority breakdown, overdue count, recent activity
- JWT authentication

## Tech Stack
- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS + Framer Motion (Space Grotesk)
- **Backend**: Django 5 + DRF · **Database**: PostgreSQL · **Queue**: Redis + Celery · **Deploy**: Docker

## Quick Start
```bash
cp backend/.env.example backend/.env
docker compose up --build
# Frontend: http://localhost:5182   API: http://localhost:8000/api/
```

## Deploying (Railway + Netlify)
1. Railway: deploy backend, set env vars from `.env.example`, note your public URL
2. Netlify: deploy frontend, set `VITE_API_URL=https://your-backend.railway.app`
3. Railway: add `CORS_ALLOWED_ORIGINS=https://your-site.netlify.app`

## API Reference

### Auth
`POST /api/auth/register/` · `POST /api/auth/login/` · `GET/PATCH /api/auth/profile/`

### TaskFlow
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/workspaces/` | Workspaces |
| GET/POST | `/api/projects/` | Projects |
| GET/PUT/DELETE | `/api/projects/<id>/` | Project detail |
| GET/POST | `/api/projects/<id>/columns/` | Kanban columns |
| GET/POST | `/api/columns/<id>/tasks/` | Tasks in column |
| GET/PUT/DELETE | `/api/tasks/<id>/` | Task detail |
| GET/POST | `/api/tasks/<id>/comments/` | Task comments |
| GET | `/api/dashboard/` | Summary stats |

## Environment Variables
`SECRET_KEY` · `DEBUG` · `DB_*` · `REDIS_URL` · `ALLOWED_HOSTS` · `CORS_ALLOWED_ORIGINS`
