"""
Run this script BEFORE starting the backend to check everything is working.

Usage:
  cd backend
  venv\Scripts\activate
  python diagnose.py
"""
import sys
import os

print("=" * 55)
print("  AI Debate System — Diagnostic Check")
print("=" * 55)
print()

errors = []

# ── 1. Check .env file ────────────────────────────────────────
print("1. Checking .env file...")
if not os.path.exists(".env"):
    if os.path.exists(".env.example"):
        import shutil
        shutil.copy(".env.example", ".env")
        print("   ✅ Created .env from .env.example")
        print("   ⚠️  IMPORTANT: Open backend/.env and set your HF_API_KEY!")
    else:
        print("   ❌ .env file missing!")
        errors.append("Create a .env file in the backend folder")
else:
    print("   ✅ .env file found")

# Load env
from dotenv import load_dotenv
load_dotenv()

db_url     = os.getenv("DATABASE_URL", "")
secret_key = os.getenv("SECRET_KEY",   "")
hf_key     = os.getenv("HF_API_KEY",   "")

print(f"   DATABASE_URL : {db_url[:40]}..." if len(db_url) > 40 else f"   DATABASE_URL : {db_url}")
print(f"   SECRET_KEY   : {'SET ✅' if secret_key else 'NOT SET ❌'}")
print(f"   HF_API_KEY   : {'SET ✅' if hf_key and hf_key != 'hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx' else 'NOT SET ❌'}")
print()

# ── 2. Check Python packages ──────────────────────────────────
print("2. Checking Python packages...")
required = ["fastapi", "uvicorn", "sqlalchemy", "psycopg2", "jose", "passlib", "httpx", "dotenv", "pydantic"]
missing = []
for pkg in required:
    try:
        __import__(pkg.replace("-", "_"))
        print(f"   ✅ {pkg}")
    except ImportError:
        print(f"   ❌ {pkg} — NOT INSTALLED")
        missing.append(pkg)

if missing:
    errors.append(f"Run: pip install -r requirements.txt")
print()

# ── 3. Check PostgreSQL connection ────────────────────────────
print("3. Checking PostgreSQL connection...")
try:
    import psycopg2
    # Parse URL
    url = db_url or "postgresql://debate_user:debate_pass@localhost:5432/debate_db"
    # Simple parse
    url = url.replace("postgresql://", "")
    user_pass, rest = url.split("@")
    user, password = user_pass.split(":")
    host_port_db = rest.split("/")
    host_port = host_port_db[0].split(":")
    host = host_port[0]
    port = int(host_port[1]) if len(host_port) > 1 else 5432
    dbname = host_port_db[1] if len(host_port_db) > 1 else "debate_db"

    conn = psycopg2.connect(
        host=host, port=port, dbname=dbname,
        user=user, password=password, connect_timeout=5
    )
    print(f"   ✅ Connected to PostgreSQL at {host}:{port}/{dbname}")

    # Check tables
    cursor = conn.cursor()
    cursor.execute("SELECT tablename FROM pg_tables WHERE schemaname='public'")
    tables = [r[0] for r in cursor.fetchall()]
    print(f"   Tables found: {tables if tables else 'NONE (will be created on first startup)'}")
    conn.close()
except Exception as e:
    print(f"   ❌ PostgreSQL connection FAILED: {e}")
    print()
    print("   FIX: Make sure PostgreSQL is running and run setup_database.bat")
    print("   Or manually run these SQL commands as postgres superuser:")
    print("     CREATE USER debate_user WITH PASSWORD 'debate_pass';")
    print("     CREATE DATABASE debate_db OWNER debate_user;")
    print("     GRANT ALL PRIVILEGES ON DATABASE debate_db TO debate_user;")
    errors.append("Fix PostgreSQL connection (see above)")
print()

# ── 4. Check HF API Key ───────────────────────────────────────
print("4. Checking Hugging Face API key...")
if not hf_key or hf_key == "hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx":
    print("   ⚠️  HF_API_KEY not set — AI responses will fail!")
    print("   Get your free key at: https://huggingface.co/settings/tokens")
    errors.append("Set HF_API_KEY in backend/.env")
elif hf_key.startswith("hf_"):
    print(f"   ✅ HF_API_KEY set (starts with hf_...)")
else:
    print("   ⚠️  HF_API_KEY looks wrong — should start with 'hf_'")
print()

# ── Summary ───────────────────────────────────────────────────
print("=" * 55)
if not errors:
    print("  ✅ ALL CHECKS PASSED!")
    print("  Run: uvicorn app.main:app --reload")
else:
    print(f"  ❌ {len(errors)} issue(s) found:")
    for i, e in enumerate(errors, 1):
        print(f"  {i}. {e}")
print("=" * 55)
