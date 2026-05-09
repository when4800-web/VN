"""
Velor Nuit — Database Setup Script

Run this ONCE to create the database, enable PostGIS, and run Alembic migrations.

Usage:
  cd packages/api
  python scripts/setup_db.py

Requirements:
  - PostgreSQL 18 running locally
  - psycopg2-binary installed (pip install -r requirements.txt)
  - .env file configured with DATABASE_URL_SYNC
"""
import subprocess
import sys

import psycopg2
from psycopg2 import sql
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT


def setup_database():
    print("🌑 Velor Nuit — Database Setup")
    print("=" * 40)

    # Read config from environment
    import os
    from dotenv import load_dotenv
    load_dotenv()

    db_url = os.getenv("DATABASE_URL_SYNC", "")
    if not db_url:
        print("❌ DATABASE_URL_SYNC not set in .env")
        sys.exit(1)

    # Parse connection params
    from urllib.parse import urlparse
    parsed = urlparse(db_url)
    dbname = parsed.path.lstrip("/")
    host = parsed.hostname or "localhost"
    port = parsed.port or 5432
    user = parsed.username or "postgres"
    password = parsed.password or ""

    print(f"📍 Connecting to PostgreSQL at {host}:{port} as {user}")

    # Connect to postgres (default db) to create velornuit db
    try:
        conn = psycopg2.connect(
            host=host, port=port, user=user, password=password, dbname="postgres"
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cur = conn.cursor()

        # Create database if not exists
        cur.execute("SELECT 1 FROM pg_database WHERE datname = %s", (dbname,))
        if not cur.fetchone():
            cur.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(dbname)))
            print(f"✅ Created database: {dbname}")
        else:
            print(f"ℹ️  Database already exists: {dbname}")

        cur.close()
        conn.close()
    except psycopg2.Error as e:
        print(f"❌ Failed to connect: {e}")
        print("\n💡 Make sure PostgreSQL is running and your credentials are correct in .env")
        sys.exit(1)

    # Connect to velornuit db and enable PostGIS
    try:
        conn = psycopg2.connect(
            host=host, port=port, user=user, password=password, dbname=dbname
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cur = conn.cursor()
        cur.execute("CREATE EXTENSION IF NOT EXISTS postgis;")
        cur.execute("CREATE EXTENSION IF NOT EXISTS postgis_topology;")
        print("✅ PostGIS extension enabled")
        cur.close()
        conn.close()
    except psycopg2.Error as e:
        print(f"⚠️  PostGIS setup warning: {e}")
        print("   PostGIS may not be installed. Install it from postgresql.org/download")

    # Run Alembic migrations
    print("\n🔄 Running Alembic migrations...")
    result = subprocess.run(
        ["python", "-m", "alembic", "upgrade", "head"],
        capture_output=True, text=True
    )
    if result.returncode == 0:
        print("✅ Migrations complete!")
        print(result.stdout)
    else:
        print("❌ Migration failed:")
        print(result.stderr)
        sys.exit(1)

    print("\n🎉 Database setup complete! You can now run: uvicorn app.main:app --reload")


if __name__ == "__main__":
    setup_database()
