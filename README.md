# FlowAI Assistant

AI Business Automation Platform — analyze documents, analyze data, automate tasks, and generate intelligent reports.

> **Status:** Architecture foundation only. Business features are not implemented yet.

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS, Shadcn UI, Framer Motion |
| Backend | Python 3.12, FastAPI |
| Database | PostgreSQL, SQLAlchemy, Alembic |
| AI | OpenAI API |
| Ops | Docker, Git |

## Repository layout

```
.
├── frontend/          # Next.js application
├── backend/           # FastAPI application
├── docker-compose.yml # Local multi-service stack
├── .env.example       # Environment template
└── README.md
```

### Frontend (`frontend/src/`)

| Path | Role |
|------|------|
| `app/` | Next.js App Router (pages, layouts, route handlers) |
| `components/` | Shared UI primitives (Shadcn + design system) |
| `features/` | Feature modules (UI + feature-local logic) |
| `services/` | API client & external service adapters |
| `hooks/` | Shared React hooks |
| `store/` | Client state (Zustand / similar) |
| `types/` | Shared TypeScript types |
| `utils/` | Pure helpers |

### Backend (`backend/app/`)

| Path | Role |
|------|------|
| `main.py` | FastAPI application entrypoint |
| `api/` | HTTP routers & dependencies |
| `core/` | Settings, logging, security, exceptions |
| `models/` | SQLAlchemy ORM models |
| `schemas/` | Pydantic request/response schemas |
| `services/` | Business logic layer |
| `repositories/` | Data access layer |
| `utils/` | Shared helpers |

## Architecture principles

1. **Layered backend** — API → Service → Repository → Database. Routers stay thin; services own rules; repositories own queries.
2. **Feature-oriented frontend** — Shared UI lives in `components/`; product capabilities live in `features/`.
3. **Config via environment** — All secrets and environment-specific values come from `.env` (see `.env.example`).
4. **Explicit errors** — Domain exceptions map to HTTP responses through a central handler.
5. **Structured logging** — JSON-friendly logging for local and container runs.
6. **Migrations first** — Schema changes go through Alembic, never ad-hoc SQL in app code.

## Quick start

### Prerequisites

- Docker & Docker Compose
- Node.js 20+ (local frontend without Docker)
- Python 3.12+ (local backend without Docker)
- Git

### 1. Environment

```bash
cp .env.example .env
# Edit .env — especially SECRET_KEY and OPENAI_API_KEY
```

### 2. Run with Docker

```bash
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API docs | http://localhost:8000/docs |
| PostgreSQL | localhost:5432 |

### 3. Local development (optional)

**Backend**

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

## API surface (foundation)

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/health` | Liveness probe |
| `GET` | `/api/v1/health` | Versioned health check |

Business routes (documents, analytics, automation, reports) will be added later under `/api/v1/`.

## Next steps (not in this scaffold)

- Auth & multi-tenant tenancy
- Document ingestion & analysis
- Data analysis pipelines
- Task automation workflows
- Report generation with OpenAI
- Shadcn component installation & design system polish

## License

Proprietary — all rights reserved.
