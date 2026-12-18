"""Exercise release policies and failure recovery using a disposable SQLite database."""

import os, tempfile
from unittest.mock import patch
from fastapi import HTTPException
from fastapi.testclient import TestClient

with tempfile.TemporaryDirectory() as tmp:
    os.environ["VIVA_DB"] = tmp + "/test.sqlite"
    from app import app

    def account(role):
        client = TestClient(app, headers={"x-viva": "1"})
        client.post(
            "/api/auth/register",
            json=dict(
                role=role, name=role, email=role + "@example.com", password="test-pass"
            ),
        ).raise_for_status()
        return client

    teacher = account("teacher")
    student = account("student")
    teacher.post("/api/class", json={"name": "Test"}).raise_for_status()
    c = teacher.get("/api/home").json()["classes"][0]
    student.post("/api/join", json={"name": c["code"]}).raise_for_status()
    for mode in ["instant", "end", "manual"]:
        items = [
            dict(
                q="Define a primary key.",
                guide="Must uniquely identify a row.",
                marks=7,
            ),
            dict(q="Explain SQL.", marks=3),
        ]
        task = dict(name="Quiz", items=items, format="Short answer", mode=mode)
        assert (
            teacher.post("/api/class/1", json=dict(task, total_marks=11)).status_code
            == 400
        )
        teacher.post("/api/class/1", json=dict(task, total_marks=10)).raise_for_status()
        tid = student.get("/api/home").json()["classes"][0]["tasks"][0]["id"]
        aid = student.post("/api/start", json=dict(task=tid)).json()["id"]

        def submit(index):
            res = student.post(
                f"/api/answer/{aid}", json=dict(index=index, text="Sample response")
            )
            res.raise_for_status()
            return res.json()

        with patch(
            "app.evaluate", return_value={"points": 5.5, "reason": "Partial"}
        ) as ai:
            first = submit(0)
            assert ("last" in first) == (mode == "instant") and "answers" not in first
            assert "guide" not in str(first) and ai.called == (mode != "manual")
        with patch("app.evaluate", side_effect=HTTPException(503)):
            done = submit(1)
            assert done["done"] and done["earned"] is None and done["score"] is None
        final = teacher.post(
            f"/api/grade/{aid}", json=dict(points=[6, 2.5], note="Review complete")
        ).json()
        assert final["grade"] == 85 and final["earned"] == 8.5
        assert student.get(f"/api/session/{aid}").json()["answers"][1]["final"] == 2.5
    for forged in [
        dict(grading=True),
        dict(mode="instant", task=tid),
        dict(marks=100, task=tid),
    ]:
        assert student.post("/api/start", json=forged).status_code == 422
    aid = student.post("/api/start", json=dict(count=1)).json()["id"]
    with patch("app.evaluate") as ai:
        result = submit(0)
        assert "earned" not in result and not ai.called
    print("Passed grading policy, release, outage and practice tests")
