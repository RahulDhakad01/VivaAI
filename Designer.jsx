import React, { useState } from "react";
import { BookOpen, ArrowDown } from "lucide-react";
import { api } from "./voice";

export default function Designer({ data, run, add, format, slots }) {
  const [brief, set] = useState({
    subject: "",
    instructions: "",
    source: "",
    difficulty: "Mixed",
    language: "English",
  });
  const [bank, B] = useState(data.subjects[0]),
    [pending, P] = useState(false),
    [message, M] = useState("");
  const bind = (k) => ({
    value: brief[k],
    onChange: (e) =>
      set({ ...brief, [k]: k === "count" ? +e.target.value : e.target.value }),
  });
  function generate(local) {
    run(async () => {
      P(true);
      M("");
      try {
        const set = local
          ? (await api("bank", { name: bank })).slice(0, slots)
          : await api("design", { ...brief, count: slots, format });
        const count = add(set, local ? bank : brief.subject);
        M(
          count + " questions added below. Check each guide before publishing.",
        );
      } finally {
        P(false);
      }
    });
  }
  async function upload(files) {
    if (!files.length) return;
    run(async () => {
      let text = brief.source;
      for (const file of files) {
        const form = new FormData();
        form.append("file", file);
        const content = await api("extract", form);
        text += (text ? "\n\n" : "") + content.text;
      }
      set({ ...brief, source: text.slice(0, 16000) });
      M(
        text.length > 16000
          ? "Only the first 16,000 characters fit. Review the extract."
          : "Text extracted. Review it before generation.",
      );
    });
  }
  return (
    <article className="stack designer">
      <div>
        <h3>Build a question set</h3>
        <p>
          Use any combination of a subject, instructions and documents. You can
          also write questions below.
        </p>
      </div>
      <label>
        Subject
        <input
          maxLength={160}
          placeholder="e.g. Operating systems"
          {...bind("subject")}
        />
      </label>
      <label>
        Instructions
        <textarea
          rows="3"
          maxLength={3000}
          placeholder="Focus on scheduling. Include a real-world scenario and ask students to justify their choices."
          {...bind("instructions")}
        />
      </label>
      <label>
        Course material · PDF, DOCX or TXT
        <input
          type="file"
          multiple
          accept=".txt,.pdf,.docx"
          onChange={(e) => upload(Array.from(e.target.files))}
        />
      </label>
      <label>
        Source text · {brief.source.length.toLocaleString()} / 16,000
        <textarea
          rows="4"
          maxLength={16000}
          placeholder="Paste notes here or review the extracted text."
          {...bind("source")}
        />
      </label>
      <div className="fields">
        {[
          [
            "difficulty",
            "Difficulty",
            ["Mixed", "Foundation", "Intermediate", "Advanced"],
          ],
          ["language", "Language", ["English", "Hindi", "Hinglish"]],
        ].map(([k, label, list]) => (
          <label key={k}>
            {label}
            <select {...bind(k)}>
              {list.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <small>
        {data.cloud
          ? "Generate sends the fields above to Gemini. Remove private student details first."
          : "Gemini is not configured. Use the local question bank or enter your own prompts."}
      </small>
      <button
        disabled={!slots || !data.cloud || pending}
        onClick={() => generate(false)}
      >
        {pending ? "Preparing questions…" : "Generate questions"} <ArrowDown />
      </button>
      <small>
        {slots
          ? slots + " empty question slots remaining."
          : "All prompts are filled. Increase total questions to add more."}
      </small>
      <details>
        <summary>
          Use the local question bank <BookOpen />
        </summary>
        <p>
          Insert up to eight questions in increasing difficulty. No cloud
          request.
        </p>
        <div className="fields">
          <select
            aria-label="Question bank"
            value={bank}
            onChange={(e) => B(e.target.value)}
          >
            {data.subjects.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <button
            className="outline"
            disabled={!slots}
            onClick={() => generate(true)}
          >
            Insert questions
          </button>
        </div>
      </details>
      {message && <p role="status">{message}</p>}
    </article>
  );
}
