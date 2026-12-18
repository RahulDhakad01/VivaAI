# VivaAI

Voice-based classroom assessments and private interview practice. Teachers design assessments, set grading rules and publish the final results. Students review voice transcripts before submitting.

## Deploy to Vercel

1. Import [RahulDhakad01/VivaAI](https://github.com/RahulDhakad01/VivaAI) using [Vercel New Project](https://vercel.com/new). Select the repository root, Vite preset and main branch. The included vercel.json builds the frontend into dist and routes API requests to api/index.py.
2. Under Storage, create a **private Vercel Blob** store and connect it to the project with the default BLOB prefix. VivaAI uses the project identity and BLOB_STORE_ID. No database URL or permanent read-write token is required. Local SQLite data stays local.
3. Set `GEMINI_API_KEY` to a fresh Gemini key. Set `GEMINI_MODEL` to `gemini-3.5-flash-lite` or another available Gemini model supporting audio and structured JSON. Use server environment variables without a VITE_ prefix. Production and preview use distinct snapshot paths. Keep access to preview deployments and repository writes restricted.
4. Deploy or redeploy after environment changes. Verify `/api/home` returns JSON with hosted and cloud set to true. Open the HTTPS URL, test the microphone, then follow the classroom walkthrough below.
5. Keep the deployment access-restricted for a demo. Registration, guest practice and the microphone test are open to site visitors. Set provider quota limits and add identity verification, rate limiting and an appropriate retention policy before accepting real classroom data.

Hosted audio goes to Gemini when recording stops. The browser uploads a mono WAV with a two-minute recording limit. File uploads are limited to 4 MB each. Hosted transcription requires internet access and a valid key. Users can type answers if transcription fails. The serverless function uses requirements.txt and does not load Whisper.

For local use open [VivaAI](http://127.0.0.1:8018) after starting the server. Use the same hostname throughout a demo so the browser keeps its session cookie.

## Classroom walkthrough

1. Open **For teachers**, register, create a class and copy its join code.
2. Choose **New assignment**. Enter a subject, provide instructions, upload files or combine these. For example, try *Database systems* with *Ask about primary and foreign keys using a college enrollment scenario. Include one question about a failed insert.* Select a difficulty, language and question count. Click **Generate questions**. Check the answers, edit any item, add a title and publish. The question bank and manual entry work without Gemini.
3. Open a separate private browser window and create a student account. Choose **Classes**, enter the code and begin. One assignment permits one attempt. Reopening the assignment resumes that attempt.
4. Listen to each question. Click **Start recording**, answer, then **Stop**. Listen back, correct the transcript, re-record or type. Submit when satisfied. The next question starts only after submission. The soft timer is a reminder. A recording ends automatically after two minutes on Vercel or three minutes locally.
5. Return to the teacher window. Open **Review**, read the transcript and guide, then publish a grade and feedback. Reload the student's report to see the grade. Use **Print / Save PDF** for a copy.
6. Try guest practice for adaptive prompts, document and resume questions, optional Gemini coaching and progress history. Register as a student before leaving the guest account to keep that history.

## Assessment settings

New assignments support 1–20 questions. Choose an oral viva, short answer, detailed explanation or case study. The format guides generation and expected depth. All formats still accept voice and text. Enter the total and click **Distribute** to split it among questions. Remainder marks go to the first questions. Each question accepts 1–100 whole marks. Editing a question updates the total. Generating questions fills empty slots and preserves the existing allocation.

**AI after each answer** displays provisional marks and an explanation immediately. **AI after submission** withholds them until the last answer. Both send each submitted answer text, the question, format, optional reference and maximum to Gemini during submission. **Teacher only** keeps grading manual. The teacher confirms or changes marks in half-mark steps and publishes feedback. Final percentage is rounded from the sum of awarded marks divided by the sum of possible marks. Earlier assignments retain their original grading format.

AI marking checks for meaning across English, Hindi and Hinglish. Review any doubtful transcription before submitting. Failed or uncertain grading remains pending for review. The report displays AI suggestions separately from teacher decisions. Private practice provides coaching and term coverage only. Students cannot request marks or override the assignment policy.

Run `/opt/anaconda3/bin/python test_marking.py` for isolated grading and release tests. `/opt/anaconda3/bin/python benchmark.py` uses four synthetic answers and live Gemini quota to check full, partial and zero credit.

## Running locally

After the first build, run `./run.sh` to serve it, or `npm start` to rebuild and start. Stop the process with Ctrl+C in a terminal you started. A different port can be set with `PORT=8020 ./run.sh`.

A fresh checkout needs Node 22.12+ or 24, Python 3.12, and the packages below. A fresh environment without models/small downloads the multilingual small model on first local transcription. Allow time for this.

```sh
npm ci
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-local.txt
export PYTHON="$PWD/.venv/bin/python"
npm start
```

For optional cloud features, put GEMINI_API_KEY and GEMINI_MODEL in .env as shown in .env.example. Restart the server after rotating the key. The UI checks configuration presence. API availability and quota are checked when a request runs. A failed generation leaves the form available for manual editing.

## Data and limitations

- The local server listens on loopback. The Vercel deployment stores a compressed SQLite snapshot in private Vercel Blob. Each request loads the snapshot and writes use conditional version checks. Conflicts require a retry. This design suits a small demo, since storage traffic increases with total data and concurrent submissions can conflict.
- Accounts, class enrolment, submitted text, guides and grades persist locally in viva.sqlite by default. Passwords use salted scrypt. Sessions last 30 days. Unsubmitted text drafts use browser session storage, so keep the same tab. Audio is temporary and is discarded on leaving the question. Refreshing while recording loses the recording.
- Local speech uses faster-whisper. Browser speech synthesis reads the prompt in the language of its text where supported. Mixed-language recognition, noisy environments, abbreviations, accents, short replies and synthesized voices can produce errors. Review transcripts before submitting. Local statistics are estimates. Long gaps are detected between segments. Filler words removed by the recognizer cannot be counted.
- Optional cloud actions send the indicated content to Gemini. These include teacher generation, custom practice generation, a second transcription and practice feedback. The second transcription accepts the recording. A transcript change does not change the original speech statistics. Never put secrets in the frontend.
- Source imports handle PDF text from up to 25 pages, DOCX paragraphs and UTF-8 TXT. Each file may be up to 5 MB locally or 4 MB when hosted. Review the 16,000-character extract. Scanned pages require prior OCR. Local notes mode uses English missing-term exercises. Gemini supports broader questions.
- Automated coverage checks reference terms. It can overvalue keyword repetition and miss good paraphrases or translations. Teachers set assignment grades. Practice follow-ups adapt to the previous answer's coverage. Class prompts are fixed in the teacher's order.
- The local test suite uses macOS say with Aman, FFmpeg, Chrome and Playwright. Run `npm test`. For the optional real service checks run `LIVE_GEMINI=1 npm test`, which sends only synthetic test material and uses quota. Tests use a temporary database on port 18018. See PLAN.md for the design.
