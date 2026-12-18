import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  Mic,
  AudioLines,
  Database,
  Code2,
  Network,
  Cpu,
  BrainCircuit,
  MessagesSquare,
  Workflow,
  FileText,
  BriefcaseBusiness,
  BookOpen,
  GraduationCap,
  Plus,
  Check,
  Menu,
  X,
  LogOut,
  FileDown,
  Copy,
  Clock3,
  ChevronRight,
  ChartNoAxesColumn,
  Users,
  Trash2,
  Pause,
} from "lucide-react";
import { Voice, Language, api } from "./voice";
import "@fontsource-variable/dm-sans";
import "./style.css";
import Designer from "./Designer";

const icons = [
  Database,
  Code2,
  Workflow,
  Cpu,
  Network,
  BrainCircuit,
  MessagesSquare,
  FileText,
  BriefcaseBusiness,
];
const colors = [
  "#1674ed",
  "#ec8317",
  "#8355d5",
  "#149872",
  "#e25477",
  "#4762d0",
  "#df7220",
  "#208daa",
  "#8c56c7",
];
const levels = ["Foundation", "Intermediate", "Advanced"];
const go = (page) => {
  location.hash = page;
  window.scrollTo(0, 0);
};
const date = (t) =>
  new Date(t * 1000).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const pct = (n) => (n == null ? "Pending" : n + "%");
function Logo() {
  return (
    <a className="logo" href="#home" aria-label="VivaAI home">
      <svg viewBox="0 0 36 36" width="35" height="35">
        <rect x="1" y="1" width="34" height="34" rx="11" fill="currentColor" />
        <path
          d="M8 16v5m5-10v14m5-18v22m5-17v12m5-9v6"
          stroke="var(--bg)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
      viva<span>Ai</span>
    </a>
  );
}
function Waves() {
  return (
    <svg
      className="waves"
      viewBox="0 0 1440 260"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        {[
          ["#fa6e8f", "#ff8b36", "#ffca46", "#78cd4b", "#3888e8", "#5047c5"],
          ["#5147c5", "#68c54e", "#ffca47", "#ff8b39", "#f86c92", "#f46d94"],
          ["#5047c5", "#3589e4", "#69c351", "#ffca49", "#ff8e36", "#fa7090"],
        ].map((c, i) => (
          <linearGradient key={i} id={"g" + i}>
            {c.map((v, j) => (
              <stop
                key={v}
                offset={["7%", "26%", "39%", "57%", "73%", "92%"][j]}
                stopColor={v}
              />
            ))}
          </linearGradient>
        ))}
      </defs>
      <g fill="none" strokeWidth="31" strokeLinecap="round">
        <path
          stroke="url(#g0)"
          d="M-20 226H94C268 226 388 29 581 29S936 226 1177 226H1460"
        />
        <path
          stroke="url(#g1)"
          d="M-20 226H226C425 226 570 65 769 65S1090 226 1355 226H1460"
        />
        <path
          stroke="url(#g2)"
          d="M-20 226H357C551 226 690 128 884 128S1210 226 1392 226H1460"
        />
      </g>
    </svg>
  );
}
function Home({ data }) {
  const teacher = data.user?.role === "teacher";
  return (
    <main>
      <div className="hero">
        <h1>
          Get ready for your next
          <br />
          viva or <strong>interview.</strong>
        </h1>
        <p>
          Practice out loud with a voice interviewer that asks follow-up
          <br className="desktop" /> questions and gives feedback after every
          answer.
        </p>
        <div className="row center">
          <a className="btn" href={teacher ? "#dashboard" : "#practice"}>
            {teacher ? "Open my classes" : "Start practicing"} <ArrowUpRight />
          </a>
          <a
            className="btn outline"
            href={
              teacher
                ? "#mic"
                : data.user?.role === "student"
                  ? "#classes"
                  : "#teachers"
            }
          >
            {teacher
              ? "Check audio"
              : data.user?.role === "student"
                ? "My classes"
                : "For teachers"}
          </a>
        </div>
      </div>
      <div className="sound">
        <Waves />
        <a className="micpill" href="#mic">
          <i>
            <b>
              <Mic size={31} />
            </b>
          </i>
          <div>
            Test your microphone<small>Say a few words to try it out</small>
          </div>
        </a>
      </div>
      <div className="strip">
        {[1, 0, 3, 4, 5].map((i) => {
          const Icon = icons[i];
          return (
            <a href={"#setup/" + i} key={i}>
              <Icon size={25} />
              {data.subjects[i]}
            </a>
          );
        })}
      </div>
      <section className="below" id="how">
        <small className="eyebrow">HOW IT WORKS</small>
        <h2>From first question to feedback.</h2>
        <div className="grid">
          {[
            [
              BookOpen,
              "Choose a topic",
              "Pick a subject, add your notes or build a mock interview from your resume.",
            ],
            [
              Mic,
              "Answer out loud",
              "Listen to the question, record at your own pace and check the transcript.",
            ],
            [
              ChartNoAxesColumn,
              "Review your answers",
              "Compare your response with a reference, then practice the concepts you missed.",
            ],
          ].map(([I, t, p]) => (
            <article key={t}>
              <I />
              <h3>{t}</h3>
              <p>{p}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="below" id="faq">
        <h2>Frequently asked questions</h2>
        {[
          [
            "Do I need an account?",
            "Start practice as a guest. Create a student account to keep your guest sessions across sign-ins and join a class.",
          ],
          [
            "Who can see my recordings?",
            "On a hosted site Gemini transcribes your recordings. Local runs use Whisper unless you request a second transcript. Recordings are discarded after you leave the question. Only submitted class answers and their speech statistics are shared with your teacher.",
          ],
          [
            "How are answers evaluated?",
            "Gemini checks meaning and gives partial credit for correct ideas when AI marking is enabled. Teachers set final marks. Local practice shows reference-term coverage.",
          ],
          [
            "Can I answer in Hindi?",
            "Choose Hindi or Hinglish for mixed speech. AI marking accepts Roman Hindi, Devanagari, English and mixed responses.",
          ],
          [
            "What if my microphone is unavailable?",
            "Every question accepts a typed answer. You can also correct voice transcripts before submitting.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <Plus />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
      <footer>
        <Logo />
        <a href="#teachers">For teachers ↗</a>
      </footer>
    </main>
  );
}
function Header({ user, page }) {
  const [open, set] = useState(false);
  useEffect(() => set(false), [page]);
  const teacher = user?.role === "teacher";
  const links = user
    ? teacher
      ? [
          ["dashboard", "My classes"],
          ["mic", "Microphone test"],
        ]
      : [
          ["dashboard", "Overview"],
          ["practice", "Practice"],
          ["classes", "Classes"],
          ["history", "History"],
          ["mic", "Mic test"],
        ]
    : [
        ["practice", "Practice"],
        ["how", "How it works"],
        ["teachers", "For teachers"],
        ["faq", "FAQ"],
      ];
  return (
    <header>
      <Logo />
      <nav className={open ? "open" : ""} onClick={() => set(false)}>
        {links.map(([v, k]) => (
          <a className={v === page ? "active" : ""} href={"#" + v} key={v}>
            {k}
          </a>
        ))}
      </nav>
      <div className="row">
        {!user || user.role === "guest" ? (
          <>
            <a className="btn outline login" href="#login">
              Sign in <ArrowUpRight />
            </a>
            <a className="btn" href="#register">
              {user ? "Save progress" : "Get started"}
            </a>
          </>
        ) : (
          <>
            <a href="#dashboard" className="username">
              {user.name.split(" ")[0]}
            </a>
            <a className="btn outline" href="#logout" aria-label="Sign out">
              <LogOut />
            </a>
          </>
        )}
        <button
          className="ghost mobile"
          aria-label="Menu"
          onClick={() => set(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
function Page({ title, sub, children, narrow = false, tag, action }) {
  return (
    <main className={"page " + (narrow ? "narrow" : "")}>
      <div className="between heading">
        <div>
          {tag && <small className="eyebrow">{tag}</small>}
          <h2>{title}</h2>
          {sub && <p>{sub}</p>}
        </div>
        {action}
      </div>
      {children}
    </main>
  );
}
function Auth({ page, run, user }) {
  const login = page === "login",
    logout = page === "logout";
  const [role, set] = useState(page === "teachers" ? "teacher" : "student");
  return (
    <Page
      narrow
      tag="VivaAI"
      title={
        logout
          ? "Sign out?"
          : login
            ? "Welcome back"
            : role === "teacher"
              ? "Teach with VivaAI"
              : "Create your account"
      }
      sub={
        logout
          ? "Your saved work stays in your account."
          : login
            ? "Sign in to open your workspace."
            : role === "teacher"
              ? "Create classes, assign oral exams and grade transcripts."
              : "Practice privately, join classes and track progress."
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(async () => {
            await api(
              "auth/" + (logout ? "logout" : login ? "login" : "register"),
              { ...Object.fromEntries(new FormData(e.target)), role },
            );
            return logout ? "home" : "dashboard";
          });
        }}
      >
        {!login && !logout && (
          <div className="segments">
            {["student", "teacher"].map((v) => (
              <button
                type="button"
                key={v}
                className={v === role ? "chosen" : ""}
                onClick={() => set(v)}
              >
                {v === "student" ? <GraduationCap /> : <BookOpen />}
                {v}
              </button>
            ))}
          </div>
        )}
        {!login && !logout && (
          <label>
            Full name
            <input
              required
              minLength="2"
              maxLength="60"
              name="name"
              autoComplete="name"
            />
          </label>
        )}
        {!logout && (
          <>
            <label>
              Email address
              <input type="email" required name="email" autoComplete="email" />
            </label>
            <label>
              Password
              <input
                type="password"
                required
                minLength={login ? 1 : 8}
                maxLength="128"
                name="password"
                autoComplete={login ? "current-password" : "new-password"}
                placeholder="At least 8 characters"
              />
            </label>
          </>
        )}
        {user?.role === "guest" && (login || role === "teacher") && (
          <p>Register as a student first to keep your guest history.</p>
        )}
        <button>
          {logout
            ? "Sign out"
            : login
              ? "Sign in"
              : "Create " + role + " account"}
          <ArrowRight />
        </button>
        <a
          className="textlink"
          href={logout ? "#dashboard" : login ? "#register" : "#login"}
        >
          {logout
            ? "Cancel"
            : login
              ? "Create an account"
              : "Already registered? Sign in"}
        </a>
      </form>
    </Page>
  );
}
function Catalogue({ data }) {
  return (
    <Page
      tag="Practice studio"
      title="What would you like to practice?"
      sub="Choose a subject or bring your own material."
      action={
        <a className="btn outline" href="#mic">
          <Mic />
          Test microphone
        </a>
      }
    >
      <div className="grid">
        {[...data.subjects, "Notes", "Resume"].map((t, i) => {
          const I = icons[i];
          return (
            <a className="topic" href={"#setup/" + i} key={t}>
              <I style={{ color: colors[i] }} />
              <ArrowUpRight />
              <h3>{t}</h3>
              <p>
                {i === 7
                  ? "Practice from your study material"
                  : i === 8
                    ? "Discuss your skills and projects"
                    : i === 6
                      ? "Behavioral interview"
                      : "Adaptive viva · 3 levels"}
              </p>
            </a>
          );
        })}
      </div>
    </Page>
  );
}
function Setup({ data, id, run, task }) {
  const topic = [...data.subjects, "Notes", "Resume"][id] || "Databases";
  const custom = id >= 7 && !task;
  const [lang, L] = useState("en"),
    [count, C] = useState(custom ? 3 : 5),
    [source, S] = useState(""),
    [level, D] = useState(1),
    [pace, P] = useState(0),
    [cloud, A] = useState(false);
  async function ensure() {
    if (!data.user) await api("auth/guest", {});
  }
  return (
    <Page
      narrow
      tag={task ? "Class assignment" : "Practice setup"}
      title={task?.title || topic}
      sub={
        task
          ? task.count +
            " questions · " +
            (task.maximum
              ? task.maximum + " marks · " + task.format + " · "
              : "") +
            "One attempt. Your teacher will see your submitted answers."
          : "Your practice answers are private."
      }
    >
      <article className="stack">
        {custom && (
          <>
            <label>
              Upload {topic.toLowerCase()} · PDF, DOCX or TXT
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={(e) => {
                  const f = e.target.files[0];
                  if (f)
                    run(async () => {
                      await ensure();
                      const b = new FormData();
                      b.append("file", f);
                      S((await api("extract", b)).text);
                    });
                }}
              />
            </label>
            <label>
              Review or paste text
              <textarea
                rows="6"
                value={source}
                maxLength="16000"
                onChange={(e) => S(e.target.value)}
              />
            </label>
            {data.cloud ? (
              <label className="inline">
                <input
                  type="checkbox"
                  checked={cloud}
                  onChange={(e) => A(e.target.checked)}
                />
                Send this text to Gemini for custom questions
              </label>
            ) : (
              <small>
                {topic === "Notes"
                  ? "Local mode creates missing-term questions from English sentences."
                  : "Local mode pairs resume excerpts with interview prompts."}
              </small>
            )}
          </>
        )}
        {!task && (
          <div className="fields">
            <label>
              Questions
              <select value={count} onChange={(e) => C(+e.target.value)}>
                {Array.from({ length: 8 }, (_, i) => (
                  <option key={i}>{i + 1}</option>
                ))}
              </select>
            </label>
            {!custom && (
              <label>
                Starting difficulty
                <select value={level} onChange={(e) => D(+e.target.value)}>
                  {levels.map((v, i) => (
                    <option value={i + 1} key={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        )}
        <div className="fields">
          <label>
            Speech language
            <Language value={lang} onChange={L} />
          </label>
          <label>
            Pace per question
            <select value={pace} onChange={(e) => P(+e.target.value)}>
              {[0, 30, 60, 90, 120, 180].map((n) => (
                <option key={n} value={n}>
                  {n ? n + " seconds" : "Untimed"}
                </option>
              ))}
            </select>
          </label>
        </div>
        {!task && (
          <small>
            Private practice provides feedback only. Your teacher sets marks and
            release timing for class assignments.
          </small>
        )}
        {(task?.mode === "instant" || task?.mode === "end") && (
          <div className="inset">
            <b>
              AI marking ·{" "}
              {task?.mode === "end"
                ? "Results at the end"
                : "After each question"}
            </b>
            <p>
              Gemini receives the question, guide and submitted answer text.
              English, Hindi and Hinglish are accepted.{" "}
              {task ? "Your teacher confirms the final marks." : ""}
            </p>
          </div>
        )}
        {task?.mode === "manual" && (
          <small>Your teacher will mark each answer.</small>
        )}
        <small>
          {lang !== "en" && !task
            ? "English reference terms may miss translated answers. "
            : ""}
          Pace targets are reminders. Recordings stop at{" "}
          {data.hosted ? "two" : "three"} minutes. You can always type.
        </small>
        <button
          onClick={() =>
            run(async () => {
              await ensure();
              const a = await api("start", {
                topic,
                lang,
                count,
                source,
                pace,
                level,
                cloud,

                task: task?.id,
              });
              return "session/" + a.id;
            })
          }
        >
          Start interview <ArrowRight />
        </button>
      </article>
    </Page>
  );
}
function MicTest({ cloud, hosted }) {
  const [lang, L] = useState("en"),
    [result, R] = useState(null),
    [busy, B] = useState(false);
  return (
    <Page
      narrow
      title="Test your microphone"
      sub="Record a sentence, stop and compare the transcript with your voice. This test isn’t saved."
    >
      <article className="stack">
        <label>
          Speech language
          <Language value={lang} onChange={L} />
        </label>
        <Voice
          hosted={hosted}
          cloud={cloud}
          lang={lang}
          onText={R}
          onBusy={B}
        />
        {result && !busy && (
          <div className="inset">
            <small>Recognized speech</small>
            <p>{result.text}</p>
            <Stats speech={result} />
          </div>
        )}
        <a className="textlink" href="#practice">
          Browse practice topics →
        </a>
      </article>
    </Page>
  );
}
function Stats({ speech: s }) {
  return s?.seconds ? (
    <small>
      {s.seconds}s · {s.wpm} words/min · {s.fillers} detected fillers
      {s.pauses != null ? " · " + s.pauses + " long gaps" : ""}
    </small>
  ) : null;
}
function Feedback({ a, i }) {
  return (
    <article className="stack review">
      <div className="between">
        <small>Question {i + 1}</small>
        <b className="points">
          {a.marks
            ? a.final != null
              ? "Final · " + a.final + " / " + a.marks
              : a.evaluation
                ? "AI · " + a.evaluation.points + " / " + a.marks
                : "Pending · " + a.marks + " marks"
            : a.score + "% coverage"}
        </b>
      </div>
      <h3>{a.q}</h3>
      <div>
        <small>Submitted answer</small>
        <p>{a.text}</p>
        <Stats speech={a.speech} />
      </div>
      {a.evaluation && (
        <div className="rationale">
          <small>
            AI feedback · {a.evaluation.points} / {a.marks}
          </small>
          <p>{a.evaluation.reason}</p>
        </div>
      )}
      {a.guide && (
        <div className="inset">
          <small>Reference guide</small>
          <p>{a.guide}</p>
        </div>
      )}
    </article>
  );
}
function Report({ a, run, update, cloud }) {
  const [grade, G] = useState(a.grade ?? ""),
    [note, N] = useState(a.note || "");
  const [points, SetPoints] = useState(() =>
    a.answers.map((x) => x.final ?? x.evaluation?.points ?? ""),
  );
  const voices = a.answers.map((x) => x.speech).filter(Boolean);
  return (
    <Page
      tag={a.name || date(a.created)}
      title={a.title}
      sub="Interview report"
      action={
        <button className="outline" onClick={() => window.print()}>
          <FileDown />
          Print / Save PDF
        </button>
      }
    >
      <div className="grid summary">
        <article>
          <small>
            {a.mode
              ? a.grade != null
                ? "Final marks"
                : a.mode === "manual"
                  ? "Teacher marks"
                  : "Provisional AI marks"
              : "Term coverage"}
          </small>
          <h2>
            {a.mode
              ? a.earned == null
                ? "Pending"
                : a.earned + " / " + a.maximum
              : pct(a.score)}
          </h2>
        </article>
        <article>
          <small>{a.task ? "Teacher grade" : "Questions answered"}</small>
          <h2>{a.task ? pct(a.grade) : a.total}</h2>
        </article>
        <article>
          <small>Average speaking rate</small>
          <h2>
            {voices.length
              ? Math.round(
                  voices.reduce((v, x) => v + x.wpm, 0) / voices.length,
                ) + " wpm"
              : "—"}
          </h2>
        </article>
      </div>
      <p>
        {a.mode
          ? a.earned == null
            ? a.task
              ? "Some answers need teacher review. Pending marks are excluded until grading is complete."
              : "Some answers could not be graded. Your responses are saved."
            : a.grade != null
              ? "Your teacher has confirmed the marks."
              : "AI marks are estimates based on meaning and partial credit."
          : "Coverage estimates reference terms mentioned, not correctness."}{" "}
        Speech counts are approximate and based on the original transcript.
      </p>
      {!a.task && (a.coach || cloud) && (
        <article className="stack coaching">
          <h3>Practice feedback</h3>
          {a.coach ? (
            ["strength", "gap", "exercise"].map((k, i) => (
              <div key={k}>
                <b>{["What went well", "What to revisit", "Try next"][i]}</b>
                <p>{a.coach[k]}</p>
              </div>
            ))
          ) : (
            <>
              <small>
                Send this session’s questions, answer excerpts and guides to
                Gemini for feedback on meaning. This request excludes audio.
              </small>
              <button
                className="outline"
                onClick={() =>
                  run(async () => {
                    const coach = await api("coach/" + a.id, {});
                    update({ ...a, coach });
                  })
                }
              >
                Get coaching feedback
              </button>
            </>
          )}
        </article>
      )}
      {a.teacher ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              update(
                await api(
                  "grade/" + a.id,
                  a.mode
                    ? { points: points.map(Number), note }
                    : { grade: +grade, note },
                ),
              );
            });
          }}
        >
          {a.mode ? (
            <>
              <div className="between">
                <h3>Review marks</h3>
                <b>
                  {points.some((x) => x === "")
                    ? "Pending"
                    : points.reduce((v, x) => v + Number(x), 0) +
                      " / " +
                      a.maximum}
                </b>
              </div>
              <small>
                Check each response and adjust the suggested marks in half-mark
                steps before publishing.
              </small>
              {a.answers.map((x, i) => (
                <div className="stack" key={i}>
                  <Feedback a={x} i={i} />
                  <label className="markedit">
                    Q{i + 1} marks out of {x.marks}
                    <input
                      required
                      type="number"
                      min="0"
                      max={x.marks}
                      step="0.5"
                      value={points[i]}
                      onChange={(e) =>
                        SetPoints(
                          points.map((v, j) => (i === j ? e.target.value : v)),
                        )
                      }
                    />
                  </label>
                </div>
              ))}
            </>
          ) : (
            <label>
              Grade out of 100
              <input
                type="number"
                min="0"
                max="100"
                required
                value={grade}
                onChange={(e) => G(e.target.value)}
              />
            </label>
          )}
          <label>
            Feedback for {a.name}
            <textarea
              required
              maxLength="3000"
              value={note}
              onChange={(e) => N(e.target.value)}
            />
          </label>
          <button>{a.grade != null ? "Update grade" : "Publish grade"}</button>
        </form>
      ) : null}
      {a.note && (
        <article className="inset">
          <b>Teacher feedback · {a.grade}%</b>
          <p>{a.note}</p>
        </article>
      )}
      <div className={a.teacher && a.mode ? "printonly" : "stack"}>
        {a.answers.map((x, i) => (
          <Feedback key={i} a={x} i={i} />
        ))}
      </div>
      <div className="row endlinks">
        <a className="btn outline" href="#dashboard">
          Back to overview
        </a>
        {!a.task && (
          <a className="btn" href="#practice">
            Practice again <ArrowRight />
          </a>
        )}
      </div>
    </Page>
  );
}
function Turn({ a, submit, cloud, hosted }) {
  const key = "viva-" + a.uid + "-" + a.id + "-" + a.index;
  const [text, T] = useState(() => sessionStorage.getItem(key) || ""),
    [speech, S] = useState(null),
    [busy, B] = useState(false),
    [saving, save] = useState(false),
    [sec, tick] = useState(0),
    [lang, L] = useState(a.lang);
  useEffect(() => {
    let t = setInterval(() => tick((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    function warn(e) {
      if (busy) {
        e.preventDefault();
        e.returnValue = "";
      }
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy]);
  function edit(v) {
    T(v);
    try {
      sessionStorage.setItem(key, v);
    } catch {}
  }
  return (
    <Page
      title={a.title}
      tag={a.task ? "Assignment" : "Practice"}
      action={
        <button
          disabled={busy}
          className="outline"
          onClick={() => go("dashboard")}
        >
          <Pause />
          Save & exit
        </button>
      }
    >
      <article className="turn stack">
        <div className="between">
          <b>
            Question {a.index + 1} of {a.total}
            {a.marks ? " · " + a.marks + " marks" : ""}
          </b>
          <small className={a.pace && sec > a.pace ? "late" : ""}>
            <Clock3 />
            {sec}s {a.pace ? " / " + a.pace + "s target" : ""}
          </small>
        </div>
        <progress value={a.index + 1} max={a.total} />
        {a.format && (
          <small className="examformat">
            {a.format} · {a.maximum} marks total
          </small>
        )}
        <h2>{a.question}</h2>
        <Voice
          hosted={hosted}
          cloud={cloud}
          auto
          question={a.question}
          topic={a.title}
          lang={lang}
          onBusy={B}
          onText={({ text, ...s }) => {
            edit(text);
            S(s.seconds ? s : null);
          }}
        />
        <div className="between">
          <b>Your answer</b>
          <Language value={lang} onChange={L} />
        </div>
        <textarea
          rows="5"
          aria-label="Your answer"
          disabled={busy || saving}
          value={text}
          maxLength={6000}
          onChange={(e) => edit(e.target.value)}
          placeholder="Speak or type your answer here…"
        />
        <Stats speech={speech} />
        <small>
          Review before submitting. A new recording replaces this draft. Audio
          stays available until you leave this question.
        </small>
        <button
          disabled={saving || busy || !text.trim()}
          onClick={async () => {
            save(true);
            try {
              await submit({ text, speech, index: a.index }, key);
            } finally {
              save(false);
            }
          }}
        >
          {saving
            ? a.mode && a.mode !== "manual"
              ? "Checking your answer…"
              : "Saving…"
            : a.index + 1 === a.total
              ? "Finish interview"
              : "Submit answer"}{" "}
          <ArrowRight />
        </button>
      </article>
    </Page>
  );
}
function Session({ id, run, data }) {
  const [a, A] = useState(null),
    [feedback, F] = useState(false);
  useEffect(() => {
    run(async () => {
      A(await api("session/" + id));
    });
  }, []);
  if (!a)
    return (
      <Page
        title="Interview"
        action={<a href="#dashboard">Back to overview</a>}
      />
    );
  if (a.done) return <Report cloud={data.cloud} a={a} update={A} run={run} />;
  if (feedback)
    return (
      <Page
        narrow
        title="Answer review"
        sub={
          a.mode
            ? a.last?.evaluation
              ? "Provisional marks for this answer."
              : "AI marking unavailable. Your answer was saved for review."
            : "Term coverage is an estimate. Compare the meaning with the guide."
        }
      >
        <Feedback a={a.task ? a.last : a.answers.at(-1)} i={a.index - 1} />
        <button className="wide" onClick={() => F(false)}>
          Next question <ArrowRight />
        </button>
      </Page>
    );
  return (
    <Turn
      hosted={data.hosted}
      cloud={data.cloud}
      key={a.index}
      a={a}
      submit={(d, key) =>
        run(async () => {
          let next = await api("answer/" + id, d);
          sessionStorage.removeItem(key);
          A(next);
          F((!next.task || next.last) && !next.done);
          window.scrollTo(0, 0);
        })
      }
    />
  );
}
function History({ data, short }) {
  const completed = data.history.filter((a) => a.done);
  const done = completed.filter((a) => !a.mode);
  return (
    <>
      <div className="grid summary">
        <article>
          <small>Completed</small>
          <h2>{completed.length}</h2>
        </article>
        <article>
          <small>Local practice coverage</small>
          <h2>
            {done.length
              ? pct(
                  Math.round(
                    done.reduce((v, a) => v + a.score, 0) / done.length,
                  ),
                )
              : "—"}
          </h2>
        </article>
        <article>
          <small>Recent local coverage</small>
          <div className="bars">
            {done
              .slice(0, 12)
              .reverse()
              .map((a) => (
                <a
                  key={a.id}
                  title={a.title + " · " + pct(a.score)}
                  href={"#session/" + a.id}
                  style={{ height: Math.max(4, a.score) + "%" }}
                />
              ))}
          </div>
        </article>
      </div>
      <div className="between sectiontitle">
        <h3>{short ? "Recent sessions" : "All sessions"}</h3>
        {short && (
          <a className="textlink" href="#history">
            View all →
          </a>
        )}
      </div>
      {!data.history.length ? (
        <article className="empty">
          <AudioLines />
          <h3>No sessions yet</h3>
          <a href="#practice" className="textlink">
            Choose your first topic →
          </a>
        </article>
      ) : (
        data.history.slice(0, short ? 4 : undefined).map((x) => (
          <a key={x.id} className="listrow between" href={"#session/" + x.id}>
            <div>
              <b>{x.title}</b>
              <small>
                {date(x.created)} · {x.task ? "Assignment" : "Practice"}
              </small>
            </div>
            <span className="row">
              {!x.done
                ? "Resume"
                : x.mode
                  ? x.earned == null
                    ? "Pending"
                    : (x.grade != null ? "Final · " : "AI · ") +
                      x.earned +
                      " / " +
                      x.maximum
                  : x.task
                    ? "Grade · " + pct(x.grade)
                    : pct(x.score) + " coverage"}
              <ChevronRight />
            </span>
          </a>
        ))
      )}
    </>
  );
}
function Classes({ data, run }) {
  const teacher = data.user.role === "teacher";
  const [name, N] = useState(""),
    [copied, C] = useState("");
  if (data.user.role === "guest")
    return (
      <article>
        <h3>Join your class</h3>
        <p>Register as a student to access assignments.</p>
        <a className="btn" href="#register">
          Create account
        </a>
      </article>
    );
  return (
    <>
      <form
        className="join"
        onSubmit={(e) => {
          e.preventDefault();
          run(async () => {
            await api(teacher ? "class" : "join", { name });
            N("");
          });
        }}
      >
        <input
          required
          value={name}
          maxLength={80}
          onChange={(e) => N(e.target.value)}
          placeholder={
            teacher ? "Class name, e.g. Computer Science V" : "Enter class code"
          }
          aria-label={teacher ? "Class name" : "Class code"}
        />
        <button>
          <Plus />
          {teacher ? "Create class" : "Join class"}
        </button>
      </form>
      {!data.classes.length && (
        <article className="empty">
          <Users />
          <h3>No classes yet</h3>
          <p>
            {teacher
              ? "Create your first class to get a join code."
              : "Ask your teacher for a class code."}
          </p>
        </article>
      )}
      {data.classes.map((c) => (
        <article className="classbox stack" key={c.id}>
          <div className="between">
            <h3>{c.name}</h3>
            {teacher && (
              <a className="btn" href={"#publish/" + c.id}>
                <Plus />
                New assignment
              </a>
            )}
          </div>
          {teacher && (
            <>
              <div className="row">
                <small>Join code</small>
                <button
                  className="outline"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(c.code);
                      C(c.code);
                    } catch {
                      window.prompt("Copy code", c.code);
                    }
                  }}
                >
                  {c.code}
                  {copied === c.code ? <Check /> : <Copy />}
                </button>
              </div>
              <details>
                <summary>
                  {c.students.length}{" "}
                  {c.students.length === 1 ? "student" : "students"} <Plus />
                </summary>
                {c.students.map((s) => (
                  <p key={s.id}>
                    {s.name} · {s.email}
                  </p>
                ))}
              </details>
            </>
          )}
          {!c.tasks.length && <small>No assignments published.</small>}
          {c.tasks.map((t) => {
            const a = data.history.find((h) => h.task === t.id);
            return (
              <div key={t.id} className="task">
                <div className="between">
                  <div>
                    <b>{t.title}</b>
                    <small>
                      {t.count} questions ·{" "}
                      {t.maximum
                        ? t.maximum + " marks · " + t.format + " · "
                        : ""}
                      {t.closed ? "Closed" : "Open"}
                    </small>
                  </div>
                  {teacher ? (
                    <button
                      className="outline"
                      onClick={() =>
                        run(async () => {
                          await api("toggle/" + t.id, {});
                        })
                      }
                    >
                      {t.closed ? "Reopen" : "Close submissions"}
                    </button>
                  ) : a?.done || !t.closed ? (
                    <a
                      className="btn outline"
                      href={a ? "#session/" + a.id : "#assigned/" + t.id}
                    >
                      {a ? (a.done ? "Report" : "Resume") : "Begin"}
                      <ArrowRight />
                    </a>
                  ) : null}
                </div>
                {teacher && (
                  <>
                    <p>
                      {t.results.length} of {c.students.length} submitted
                    </p>
                    {t.results.map((s) => (
                      <a
                        className="listrow between"
                        key={s.id}
                        href={"#session/" + s.id}
                      >
                        <div>
                          {s.name}
                          <small>{s.email}</small>
                        </div>
                        <span>
                          {s.grade == null ? "Review" : pct(s.grade)} →
                        </span>
                      </a>
                    ))}
                  </>
                )}
              </div>
            );
          })}
        </article>
      ))}
    </>
  );
}
function Publish({ id, run, data }) {
  const blank = () => ({ q: "", guide: "", marks: 5 });
  const [mode, M] = useState(data.cloud ? "instant" : "manual"),
    [format, Format] = useState("Oral viva"),
    [total, Total] = useState(""),
    [items, I] = useState(() => Array.from({ length: 5 }, blank)),
    [name, N] = useState("");
  const sum = items.reduce((a, x) => a + Number(x.marks), 0);
  const empty = (x) => !x.q.trim() && !x.guide.trim();
  const slots = items.filter(empty).length;
  function resize(n) {
    if (n >= items.length)
      I([...items, ...Array.from({ length: n - items.length }, blank)]);
    else {
      const next = [...items];
      while (next.length > n) {
        const index = next.findLastIndex(empty);
        if (index < 0)
          throw Error("Remove a filled question using its trash button first.");
        next.splice(index, 1);
      }
      I(next);
    }
  }
  function distribute() {
    const n = Number(total);
    if (!Number.isInteger(n) || n < items.length || n > items.length * 100)
      throw Error("Allow between 1 and 100 whole marks per question.");
    I(
      items.map((x, i) => ({
        ...x,
        marks: Math.floor(n / items.length) + (i < n % items.length ? 1 : 0),
      })),
    );
    Total("");
  }
  return (
    <Page
      title="New assignment"
      sub="Everyone receives the same questions in order. Students see guides after submitting the full interview."
    >
      <article className="stack settings">
        <div className="between">
          <h3>Assessment settings</h3>
          <b className="points">
            {items.length} {items.length === 1 ? "question" : "questions"} ·{" "}
            {sum} marks
          </b>
        </div>
        <div className="fields">
          <label>
            Total questions
            <select
              value={items.length}
              onChange={(e) => {
                const n = +e.target.value;
                run(async () => resize(n));
              }}
            >
              {Array.from({ length: 20 }, (_, i) => (
                <option key={i}>{i + 1}</option>
              ))}
            </select>
          </label>
          <label>
            Answer format
            <select value={format} onChange={(e) => Format(e.target.value)}>
              {[
                "Oral viva",
                "Short answer",
                "Detailed explanation",
                "Case study",
              ].map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </label>
          <label>
            Marking & release
            <select value={mode} onChange={(e) => M(e.target.value)}>
              <option disabled={!data.cloud} value="instant">
                AI after each answer
              </option>
              <option disabled={!data.cloud} value="end">
                AI after submission
              </option>
              <option value="manual">Teacher only</option>
            </select>
          </label>
          <label>
            Total marks
            <div className="row distribute">
              <input
                type="number"
                min={items.length}
                max={100 * items.length}
                placeholder={String(sum)}
                value={total}
                onChange={(e) => Total(e.target.value)}
              />
              <button
                type="button"
                className="outline"
                disabled={!total}
                onClick={() => run(async () => distribute())}
              >
                Distribute
              </button>
            </div>
          </label>
        </div>
        <small>
          Distribute a total across all questions or edit individual marks.
          Generation fills empty questions and preserves your marks.{" "}
          {mode !== "manual"
            ? "Gemini checks meaning against your reference when provided. You confirm the final marks."
            : ""}
        </small>
      </article>
      <div className="builder">
        <Designer
          slots={slots}
          format={format}
          data={data}
          run={run}
          add={(set, title) => {
            const incoming = [...set];
            I(
              items.map((x) => {
                if (!empty(x) || !incoming.length) return x;
                const { q, guide } = incoming.shift();
                return { ...x, q, guide };
              }),
            );
            if (!name) N((title || "Oral assessment").slice(0, 80));
            return set.length;
          }}
        />
        <div>
          <h3 className="sectiontitle">Review & publish</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(async () => {
                if (total !== "")
                  throw Error(
                    "Distribute the proposed total or clear it before publishing.",
                  );
                await api("class/" + id, {
                  name,
                  items: items.map((x) => ({ ...x, marks: Number(x.marks) })),
                  mode,
                  format,
                  total_marks: sum,
                });
                return "dashboard";
              });
            }}
          >
            <label>
              Assignment title
              <input
                required
                maxLength={80}
                value={name}
                onChange={(e) => N(e.target.value)}
              />
            </label>
            {items.map((x, i) => (
              <div className="inset stack" key={i}>
                <div className="between">
                  <b>Question {i + 1}</b>
                  {items.length > 1 && (
                    <button
                      type="button"
                      aria-label="Remove"
                      className="ghost"
                      onClick={() => I(items.filter((y) => y !== x))}
                    >
                      <Trash2 />
                    </button>
                  )}
                </div>
                <label className="markedit">
                  Q{i + 1} marks
                  <input
                    type="number"
                    required
                    min="1"
                    max="100"
                    value={x.marks}
                    onChange={(e) =>
                      I(
                        items.map((y) =>
                          x === y ? { ...x, marks: e.target.value } : y,
                        ),
                      )
                    }
                  />
                </label>
                {["q", "guide"].map((k) => (
                  <label key={k}>
                    {k === "q"
                      ? "Prompt"
                      : "Reference answer or marking guide (optional)"}
                    <textarea
                      required={k === "q"}
                      maxLength={k === "q" ? 700 : 1200}
                      value={x[k]}
                      onChange={(e) =>
                        I(
                          items.map((y) =>
                            x === y ? { ...x, [k]: e.target.value } : y,
                          ),
                        )
                      }
                    />
                  </label>
                ))}
              </div>
            ))}
            {items.length < 20 && (
              <button
                className="outline"
                type="button"
                onClick={() => I([...items, blank()])}
              >
                <Plus />
                Add question
              </button>
            )}
            <button>
              Publish assignment <ArrowRight />
            </button>
          </form>
        </div>
      </div>
    </Page>
  );
}
function App() {
  const [route, R] = useState(location.hash.slice(1) || "home"),
    [data, D] = useState(),
    [error, E] = useState(""),
    [busy, B] = useState(false),
    lock = useRef(false);
  const [page, param] = route.split("/"),
    id = Number(param);
  async function refresh() {
    D(await api("home"));
  }
  async function run(fn) {
    if (lock.current) return;
    lock.current = true;
    B(true);
    E("");
    try {
      const next = await fn();
      await refresh();
      if (typeof next === "string") go(next);
    } catch (e) {
      E(e.message);
    } finally {
      lock.current = false;
      B(false);
    }
  }
  useEffect(() => {
    const change = () => {
      E("");
      R(location.hash.slice(1) || "home");
      refresh().catch((e) => E(e.message));
    };
    change();
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    if (!["dashboard", "classes", "history"].includes(page)) return;
    const sync = () => {
      if (!lock.current && !document.hidden) refresh().catch(() => {});
    };
    const interval = setInterval(sync, 15000);
    window.addEventListener("focus", sync);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", sync);
    };
  }, [page]);
  const home = ["home", "how", "faq"].includes(page);
  useEffect(() => {
    if (home && page !== "home")
      document.getElementById(page)?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [route, !!data]);
  if (!data)
    return (
      <div className="empty">
        {error || "Opening VivaAI…"}
        {error && <button onClick={() => location.reload()}>Retry</button>}
      </div>
    );
  const { user } = data,
    teacher = user?.role === "teacher";
  const task = data.classes.flatMap((c) => c.tasks).find((t) => t.id === id);
  const classes = teacher || page === "classes";
  const props = { data, run, user, page, id };
  const body = home ? (
    <Home data={data} />
  ) : ["login", "register", "logout", "teachers"].includes(page) ? (
    <Auth {...props} />
  ) : page === "mic" ? (
    <MicTest hosted={data.hosted} cloud={data.cloud} />
  ) : page === "session" && user ? (
    <Session {...props} />
  ) : teacher && page === "publish" ? (
    <Publish {...props} />
  ) : !teacher && page === "practice" ? (
    <Catalogue data={data} />
  ) : !teacher && (page === "setup" || (page === "assigned" && task)) ? (
    <Setup {...props} task={page === "assigned" ? task : null} />
  ) : !user ? (
    <Auth {...props} page="login" />
  ) : (
    <Page
      tag={
        teacher
          ? "Teacher workspace"
          : user.role === "guest"
            ? "Guest workspace"
            : "Student workspace"
      }
      title={
        classes
          ? "My classes"
          : page === "history"
            ? "Session history"
            : "Welcome, " + user.name.split(" ")[0]
      }
      action={
        !classes && (
          <a href="#practice" className="btn">
            <Plus />
            New practice
          </a>
        )
      }
      sub={
        teacher
          ? "Manage assignments, enrollment and reviews."
          : user.role === "guest"
            ? "Create a student account to keep your sessions across sign-ins."
            : ""
      }
    >
      {classes ? (
        <Classes {...props} />
      ) : (
        <History data={data} short={page !== "history"} />
      )}
    </Page>
  );
  return (
    <div className={home ? "landing" : "workspace"}>
      <Header user={user} page={page} />
      <React.Fragment key={route}>{body}</React.Fragment>
      {error && (
        <div role="alert" className="toast">
          {error}
          <button aria-label="Dismiss" onClick={() => E("")}>
            <X />
          </button>
        </div>
      )}
      {busy && <div className="loader" aria-label="Working" />}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
