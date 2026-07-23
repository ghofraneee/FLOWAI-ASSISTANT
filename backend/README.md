# FlowAI Assistant — Backend
# FastAPI + SQLAlchemy + Alembic architecture scaffold.

## Run locally

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## Migrations

```bash
alembic revision --autogenerate -m "message"
alembic upgrade head
```

API docs (debug): http://localhost:8000/docs
