"""Shared SQL for local SQLite and hosted PostgreSQL."""

import os, sqlite3, threading
from contextlib import closing, contextmanager
from fastapi import HTTPException
from dotenv import load_dotenv

load_dotenv()
HOSTED = os.getenv("VERCEL") == "1" or os.getenv("VIVA_HOSTED") == "1"
DSN = os.getenv("DATABASE_URL") or os.getenv("POSTGRES_URL")
if os.getenv("VIVA_DB") and not HOSTED:
    DSN = None
if DSN:
    import psycopg
    from psycopg.rows import dict_row

    Conflict = psycopg.errors.UniqueViolation
else:
    Conflict = sqlite3.IntegrityError

SCHEMA = """
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT,role TEXT,email TEXT UNIQUE,pw TEXT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid INTEGER,expires DOUBLE PRECISION);
CREATE TABLE IF NOT EXISTS classes(id INTEGER PRIMARY KEY,owner INTEGER,name TEXT,code TEXT UNIQUE);
CREATE TABLE IF NOT EXISTS members(cid INTEGER,uid INTEGER,PRIMARY KEY(cid,uid));
CREATE TABLE IF NOT EXISTS tasks(id INTEGER PRIMARY KEY,cid INTEGER,title TEXT,items TEXT,closed INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS attempts(id INTEGER PRIMARY KEY,uid INTEGER,task INTEGER,title TEXT,created DOUBLE PRECISION,state TEXT,done INTEGER DEFAULT 0,score INTEGER,grade INTEGER,note TEXT,UNIQUE(uid,task));
"""
ready = False
lock = threading.Lock()


class Store:
    def __init__(self, db):
        self.db = db

    def execute(self, sql, args=()):
        if DSN:
            sql = sql.replace("?", "%s")
        return self.db.execute(sql, args)

    def lock_attempt(self, aid):
        if DSN:
            self.execute("SELECT id FROM attempts WHERE id=? FOR UPDATE", (aid,))
        else:
            self.execute("BEGIN IMMEDIATE")


def connect():
    if DSN:
        return psycopg.connect(
            DSN, connect_timeout=10, prepare_threshold=None, row_factory=dict_row
        )
    if HOSTED:
        raise HTTPException(
            503, "Configure DATABASE_URL with a PostgreSQL connection and redeploy."
        )
    db = sqlite3.connect(
        os.getenv("VIVA_DB", "viva.sqlite"), timeout=10, check_same_thread=False
    )
    db.row_factory = sqlite3.Row
    return db


def database():
    global ready
    with closing(connect()) as db:
        with lock:
            if not ready:
                if DSN:
                    with db.transaction():
                        db.execute("SELECT pg_advisory_xact_lock(786021042)")
                        for sql in SCHEMA.replace(
                            "id INTEGER PRIMARY KEY", "id SERIAL PRIMARY KEY"
                        ).split(";"):
                            if sql.strip():
                                db.execute(sql)
                else:
                    db.executescript("PRAGMA journal_mode=WAL;" + SCHEMA)
                ready = True
        try:
            yield Store(db)
            db.commit()
        except Exception:
            db.rollback()
            raise
