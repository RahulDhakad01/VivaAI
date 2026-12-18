"""Local SQLite file or an optimistic, private Vercel Blob snapshot for small demos."""

import os, sqlite3, threading, gzip, re
from contextlib import closing
import httpx
from fastapi import HTTPException
from dotenv import load_dotenv

load_dotenv()
HOSTED = os.getenv("VERCEL") == "1" or os.getenv("VIVA_HOSTED") == "1"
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
        return self.db.execute(sql, args)

    def lock_attempt(self, aid):
        self.db.execute("BEGIN IMMEDIATE")


class Snapshot:
    """Read without the CDN cache and conditionally replace only the version we loaded."""

    def __init__(self):
        self.store = os.getenv("BLOB_STORE_ID", "").removeprefix("store_")
        if not re.fullmatch(r"[a-zA-Z0-9-]+", self.store):
            raise HTTPException(
                503, "Connect a private Vercel Blob store to VivaAI and redeploy."
            )
        from vercel.oidc import get_vercel_oidc_token_sync

        try:
            token = get_vercel_oidc_token_sync()
        except Exception:
            raise HTTPException(
                503, "Vercel storage authorization is unavailable."
            ) from None
        self.headers = {
            "Authorization": "Bearer " + token,
            "x-vercel-blob-store-id": self.store,
        }
        env = "production" if os.getenv("VERCEL_ENV") == "production" else "preview"
        self.path = f"vivaai/{env}/classroom-v1.bin"
        self.etag = None

    def request(self, method, url, **kw):
        try:
            res = httpx.request(method, url, timeout=12, **kw)
        except httpx.HTTPError:
            raise HTTPException(
                503, "Storage connection interrupted. Reload before retrying."
            ) from None
        if res.status_code in (409, 412):
            version = "update" if self.etag else "create"
            raise HTTPException(
                409, f"Another update arrived first. Reload and retry your change. ({version} {res.status_code})"
            )
        if not res.is_success and not (method == "GET" and res.status_code == 404):
            raise HTTPException(
                503,
                f"Private storage {method} failed ({res.status_code}). Please retry.",
            )
        return res

    def read(self):
        res = self.request(
            "GET",
            f"https://{self.store.lower()}.private.blob.vercel-storage.com/{self.path}",
            params={"cache": "0"},
            headers=self.headers,
        )
        if res.status_code == 404:
            return None
        self.etag = res.headers.get("etag", "").removeprefix('W/').strip('"')
        if not self.etag:
            raise HTTPException(503, "Storage version missing. Updates paused.")
        return gzip.decompress(res.content)

    def save(self, data):
        headers = {
            **self.headers,
            "x-api-version": "13",
            "x-add-random-suffix": "0",
            "x-vercel-blob-access": "private",
            "x-content-type": "application/octet-stream",
            "x-allow-overwrite": "1" if self.etag else "0",
        }
        if self.etag:
            headers["x-if-match"] = self.etag
        self.request(
            "PUT",
            "https://vercel.com/api/blob",
            params={"pathname": self.path},
            headers=headers,
            content=gzip.compress(data, compresslevel=2, mtime=0),
        )


def database():
    global ready
    path = ":memory:" if HOSTED else os.getenv("VIVA_DB", "viva.sqlite")
    with closing(sqlite3.connect(path, timeout=10, check_same_thread=False)) as db:
        db.row_factory = sqlite3.Row
        if HOSTED:
            store = Snapshot()
            data = store.read()
            if data is not None:
                db.deserialize(data)
            db.executescript(SCHEMA)
        else:
            with lock:
                if not ready:
                    db.executescript("PRAGMA journal_mode=WAL;" + SCHEMA)
                    ready = True
        with db:
            yield Store(db)
        if HOSTED and db.total_changes:
            store.save(db.serialize())
