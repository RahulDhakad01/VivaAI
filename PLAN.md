# VivaAI implementation plan

## People and permissions
- Visitors can test the microphone and start a private practice session without credentials. A guest cookie owns its history. Registration from the same guest session upgrades it to a student account.
- Students can join a class by code, see its assignments, submit one attempt per assignment, read feedback and export reports. Personal practice and uploaded content stay private.
- Teachers create independent classes, distribute join codes, inspect enrolment, publish ordered prompts with private marking guides, close submissions and review completed work. A teacher can revise a grade with written feedback. No teacher access to practice, in-progress answers or other teachers' classes.
- Account roles are fixed on creation. Each API operation derives ownership from an opaque session cookie. Teacher self-registration gives access only to newly created classes.

## Journey and state
1. Public home, subject catalogue, microphone test, account entry, teacher overview and FAQ.
2. Practice setup chooses a subject, notes or resume, language, length, difficulty and optional pace target. Extract text on the server. Optional Gemini generation requires a server key and explicit consent.
3. Saved attempt tracks ordered questions, current index, submitted transcripts, coverage feedback and speech measures. Practice adapts the next question to performance. Assigned attempts use a fixed sequence for fairness.
4. Play question, stop playback before opening microphone, show input level and duration, explicitly stop, transcribe, review, correct or retry, submit. Never advance on silence. Provide typed input throughout. Save drafts locally and submitted answers in SQLite. A stale submission must not skip a question.
5. Practice shows coaching between turns. Assignment guides are withheld until completion. Results distinguish automated suggestions from teacher marks. History supports resume, comparison and print to PDF.

## Marking policy

Only teachers choose the assignment format, allocation, marking mode and release timing. The server reads those settings from the saved assignment. Private practice has feedback and reference-term coverage only. A teacher owns final grades. Uncertain or failed AI evaluations stay pending for human review.

## Hosted architecture

Vercel serves the Vite build and routes API calls to a FastAPI function. A private Vercel Blob store persists the classroom SQLite snapshot with conditional writes. The browser converts recordings to bounded 16 kHz mono WAV for Gemini transcription. Local development uses SQLite and Whisper by default.

## Reliability and verification
- Local FastAPI server serves compiled React and same-origin API. SQLite transactions protect enrolments, submissions and grading. Validate uploads, roles, counts and lengths. Bind to loopback. Hosted classrooms require HTTPS, backups, identity verification and rate limits.
- Use local multilingual Whisper with bounded recording duration, one inference at a time, noise and silence checks. Keep audio in memory, allow playback and retry. Browser speech synthesis availability varies. Hindi or mixed answers need manual review when the guide is English.
- Exercise teacher and student workflows using separate sessions, cross-account denial, duplicate submissions, file parsing, adaptive practice, reports, mobile widths and browser fake microphone with speech and silence. Physical microphone, accent and classroom noise tests remain essential before real grading.
