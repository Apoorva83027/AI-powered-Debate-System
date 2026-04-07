from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# ── IMPORTANT: import models FIRST so SQLAlchemy registers all tables ──
from app.models import models  # noqa: F401
from app.db.database import engine, Base
from app.api import auth, debates, messages, evaluation

# Create SQLite tables automatically on startup (Postgres commented)
Base.metadata.create_all(bind=engine)  # Works for SQLite

app = FastAPI(
    title="AI Debate System API",
    description="Backend for AI-powered debate platform",
    version="1.0.0"
)

# CORS — allow React dev server on port 3000
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router,       prefix="/api/auth",     tags=["Auth"])
app.include_router(debates.router,    prefix="/api/debates",  tags=["Debates"])
app.include_router(messages.router,   prefix="/api/messages", tags=["Messages"])
app.include_router(evaluation.router, prefix="/api/evaluate", tags=["Evaluation"])


@app.get("/")
def root():
    return {"message": "AI Debate System API is running!"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/api/debug/tables")
def debug_tables():
    """Check which tables exist in the database."""
    from sqlalchemy import inspect
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    return {"tables": tables, "count": len(tables)}


@app.get("/api/debug/test-db")
def test_db():
    """Quick DB connection test."""
    try:
        with engine.connect() as conn:
            from sqlalchemy import text
            result = conn.execute(text("SELECT 1"))
            return {"db_connected": True, "result": str(result.fetchone())}
    except Exception as e:
        return {"db_connected": False, "error": str(e)}

