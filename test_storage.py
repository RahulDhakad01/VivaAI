"""Simulate cold starts and conflicting writes without a live storage credential."""

import tempfile, os
from unittest.mock import patch
import httpx
from fastapi import HTTPException
from fastapi.testclient import TestClient

with tempfile.TemporaryDirectory() as tmp:
    os.environ["VIVA_DB"] = tmp + "/private.sqlite"
    import storage
    from app import app

saved = {}


def init(self):
    self.store = "example"
    self.etag = None
    self.path = "vivaai/testing/classroom.bin"
    self.headers = {}


def fake(method, url, headers, **kw):
    if method == "GET":
        assert kw["params"] == {"cache": "0"}
        if not saved:
            return httpx.Response(404)
        return httpx.Response(
            200, content=saved["data"], headers={"etag": '"%s"' % saved["v"]}
        )
    assert headers["x-vercel-blob-access"] == "private"
    if saved and headers.get("x-if-match") != str(saved["v"]):
        return httpx.Response(412)
    saved.update(data=kw["content"], v=saved.get("v", 0) + 1)
    return httpx.Response(200)


with patch.object(storage, "HOSTED", True), patch.object(
    storage.Snapshot, "__init__", init
), patch.object(storage.httpx, "request", fake):
    c = TestClient(app, base_url="https://testserver", headers={"x-viva": "1"})
    assert c.get("/api/home").status_code == 200 and not saved
    assert c.post("/api/auth/guest", json={}).status_code == 200
    assert c.get("/api/home").json()["user"]["role"] == "guest"
    a = storage.Snapshot()
    old = a.read()
    assert c.post("/api/start", json={"count": 2}).status_code == 200
    try:
        a.save(old)
        raise AssertionError("Stale write accepted")
    except HTTPException as e:
        assert e.status_code == 409
    assert len(c.get("/api/home").json()["history"]) == 1
    with patch.object(storage.Snapshot, "save", side_effect=HTTPException(409)):
        assert c.post("/api/start", json={}).status_code == 409
    assert len(c.get("/api/home").json()["history"]) == 1
print("Private snapshots, fresh connections and stale writes passed")
