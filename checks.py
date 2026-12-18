import io, os, sys, wave
from docx import Document
from pypdf import PdfWriter
import httpx

url = "http://127.0.0.1:" + os.environ["PORT"] + "/api/"


def make():
    return httpx.Client(base_url=url, headers={"x-viva": "1"}, timeout=120)


def post(client, path, expected=200, **data):
    res = client.post(path, json=data)
    assert res.status_code == expected, (path, res.status_code, res.text)
    return res.json()


def account(name, role):
    c = make()
    post(
        c,
        "auth/register",
        name=name,
        role=role,
        email=name + "@example.com",
        password="testpassword",
    )
    return c


teacher = account("Professor", "teacher")
other = account("Outside", "teacher")
student = account("Learner", "student")
outsider = account("Other", "student")
post(student, "class", 403, name="Unauthorized")
post(teacher, "class", name="CS")
group = teacher.get("home").json()["classes"][0]
post(student, "join", name=group["code"])
post(student, "design", 403, subject="DBMS")
bank = post(teacher, "bank", name="Databases")
post(teacher, "class/" + str(group["id"]), name="Exam", items=bank[:2])
task = student.get("home").json()["classes"][0]["tasks"][0]
assert "items" not in task
tid = task["id"]
post(other, "toggle/" + str(tid), 403)
post(outsider, "start", 404, task=tid)
aid = str(post(student, "start", task=tid)["id"])
assert str(post(student, "start", task=tid)["id"]) == aid
assert teacher.get("session/" + aid).status_code == 404
assert outsider.get("session/" + aid).status_code == 404
post(teacher, "toggle/" + str(tid))
post(student, "answer/" + aid, 400, index=0, text="Answer")
post(teacher, "toggle/" + str(tid))
first = post(
    student,
    "answer/" + aid,
    index=0,
    text="A primary key uniquely identifies a row and cannot be null.",
)
assert "guide" not in str(first) and "answers" not in first
post(student, "answer/" + aid, 409, index=0, text="Duplicate answer")
last = post(
    student,
    "answer/" + aid,
    index=1,
    text="References another table to enforce integrity",
)
assert last["done"]
post(student, "grade/" + aid, 403, grade=99, note="Self grading")
post(other, "grade/" + aid, 404, grade=99, note="Wrong teacher")
post(teacher, "grade/" + aid, 400, points=[7, 1], note="Invalid")
post(teacher, "grade/" + aid, 400, points=[4, 1.3], note="Invalid")
post(teacher, "grade/" + aid, points=[5, 3.5], note="Good")
assert student.get("session/" + aid).json()["grade"] == 85
print("Passed role boundaries, duplicate, closure and grade tests")
doc = Document()
doc.add_paragraph(
    "A primary key uniquely identifies each row in the database. A foreign key maintains referential integrity."
)
buf = io.BytesIO()
doc.save(buf)
text = student.post("extract", files={"file": ("test.docx", buf.getvalue())}).json()[
    "text"
]
for mode in ["Notes", "Resume"]:
    post(student, "start", source=text, topic=mode, count=2)
assert student.post("extract", files={"file": ("broken.pdf", b"no")}).status_code == 400
buf = io.BytesIO()
with wave.open(buf, "wb") as w:
    w.setparams((1, 2, 16000, 0, "NONE", "NONE"))
    w.writeframes(bytes(64000))
assert (
    student.post("listen", files={"file": ("quiet.wav", buf.getvalue())}).status_code
    == 400
)
print("Passed document, custom practice and silence checks")
if os.getenv("LIVE_GEMINI"):
    rows = post(
        teacher,
        "design",
        subject="DBMS",
        source=text,
        instructions="Use a practical example.",
        count=2,
    )
    assert len(rows) == 2
    print("Live teacher generation passed")
    with open(sys.argv[1], "rb") as f:
        res = student.post("listen?cloud=true", files={"file": ("speech.wav", f)})
        print("Gemini transcript", res.json())
        assert "primary key" in res.json()["text"].lower()
