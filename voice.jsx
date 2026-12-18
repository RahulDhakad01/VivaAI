import React, { useEffect, useRef, useState } from "react";
import { Mic, Square, Volume2, RotateCcw, LoaderCircle } from "lucide-react";

export async function api(path, data, signal) {
  const form = data instanceof FormData;
  const r = await fetch("/api/" + path, {
    method: data ? "POST" : "GET",
    headers: {
      "x-viva": "1",
      ...(!form ? { "Content-Type": "application/json" } : {}),
    },
    body: form ? data : JSON.stringify(data),
    signal,
  });
  const value = await r.json().catch(() => ({}));
  if (!r.ok)
    throw Error(
      typeof value.detail === "string"
        ? value.detail
        : "Please check your input and try again.",
    );
  return value;
}
export const languages = [
  ["en", "English"],
  ["hi", "Hindi"],
  ["auto", "Hinglish · Hindi + English"],
];
export function Language({ value, onChange }) {
  return (
    <select
      aria-label="Speech language"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {languages.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </select>
  );
}
export function Voice({
  question,
  lang,
  topic,
  onText,
  onBusy,
  cloud,
  hosted,
  auto = false,
}) {
  const [phase, set] = useState("idle"),
    [error, fail] = useState(""),
    [url, play] = useState(""),
    [seconds, tick] = useState(0),
    [reading, read] = useState(false);
  const [compare, Compare] = useState(false);
  const [alternative, Alt] = useState(""),
    [original, Orig] = useState(null);
  const ref = useRef({}),
    canvas = useRef(),
    player = useRef();
  const busy = phase !== "idle",
    recording = phase === "recording";
  function close(r) {
    clearInterval(r.timer);
    cancelAnimationFrame(r.frame);
    r.stream?.getTracks().forEach((t) => t.stop());
    r.ctx?.close().catch(() => {});
  }
  function silence() {
    window.speechSynthesis?.cancel();
    read(false);
    player.current?.pause();
  }
  function speak() {
    silence();
    if (reading) return;
    if (!window.speechSynthesis)
      return fail("Speech playback is unavailable in this browser.");
    const u = new SpeechSynthesisUtterance(question.replace(/____/g, "blank"));
    u.lang = /[\u0900-\u097F]/.test(question) ? "hi-IN" : "en-IN";
    u.rate = 0.95;
    u.onend = () => read(false);
    u.onerror = (e) => {
      read(false);
      if (!["interrupted", "canceled"].includes(e.error))
        fail("Could not play the question. Read the text above.");
    };
    read(true);
    window.speechSynthesis.speak(u);
  }
  useEffect(() => {
    if (auto) speak();
    return () => {
      let r = ref.current;
      r.dead = true;
      r.abort?.abort();
      close(r);
      URL.revokeObjectURL(r.url);
      window.speechSynthesis?.cancel();
    };
  }, []);
  function state(s) {
    set(s);
    onBusy?.(s !== "idle");
  }
  async function transcribe(r, second = false) {
    fail("");
    state("processing");
    r.abort = new AbortController();
    const timeout = setTimeout(() => r.abort.abort(), 180000);
    try {
      const form = new FormData();
      form.append(
        "file",
        hosted ? await uploadWav(r.blob) : r.blob,
        hosted ? "answer.wav" : "answer.webm",
      );
      let result = await api(
        "listen?cloud=" +
          second +
          "&lang=" +
          lang +
          "&topic=" +
          encodeURIComponent(topic || ""),
        form,
        r.abort.signal,
      );
      if (!r.dead) {
        if (second) Alt(result.text);
        else {
          Orig(result);
          onText(result);
          if (compare) {
            await transcribe(r, true);
          }
        }
      }
    } catch (e) {
      if (!r.dead)
        fail(
          e.name === "AbortError"
            ? "Transcription timed out. Retry or type your answer."
            : e.message,
        );
    } finally {
      clearTimeout(timeout);
      if (!r.dead) state("idle");
    }
  }
  async function start() {
    silence();
    fail("");
    tick(0);
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
      return fail(
        "Microphone access needs localhost or HTTPS and a supported browser. You can type instead.",
      );
    const r = (ref.current = { url: ref.current.url });
    state("asking");
    try {
      r.ctx = new AudioContext();
      await r.ctx.resume();
      r.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
      });
      if (r.dead) return close(r);
      const analyser = r.ctx.createAnalyser();
      analyser.fftSize = 256;
      r.ctx.createMediaStreamSource(r.stream).connect(analyser);
      let buffer = new Uint8Array(128);
      const draw = () => {
        if (canvas.current) {
          const c = canvas.current.getContext("2d");
          analyser.getByteFrequencyData(buffer);
          c.clearRect(0, 0, 240, 48);
          for (let i = 0; i < 40; i++) {
            c.fillStyle = "hsl(" + (235 - i * 5) + " 82% 58%)";
            const h = 3 + buffer[i] * 0.16;
            c.fillRect(6 * i, 24 - h / 2, 3, h);
          }
        }
        r.frame = requestAnimationFrame(draw);
      };
      const mimeType = [
        "audio/webm;codecs=opus",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ].find((x) => MediaRecorder.isTypeSupported(x));
      r.rec = new MediaRecorder(r.stream, mimeType ? { mimeType } : undefined);
      const chunks = [];
      r.rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      r.rec.onerror = () => {
        r.failed = true;
        close(r);
        fail("Recording failed. Try again or type your answer.");
        state("idle");
      };
      r.rec.onstop = () => {
        close(r);
        if (r.dead || r.failed) return;
        Alt("");
        Orig(null);
        r.blob = new Blob(chunks, { type: r.rec.mimeType });
        URL.revokeObjectURL(r.url);
        r.url = URL.createObjectURL(r.blob);
        play(r.url);
        transcribe(r);
      };
      r.rec.start();
      const t = Date.now();
      state("recording");
      draw();
      r.timer = setInterval(() => {
        const s = Math.floor((Date.now() - t) / 1000);
        tick(s);
        if (s >= (hosted ? 120 : 180)) stop();
      }, 250);
    } catch (e) {
      close(r);
      if (!r.dead) {
        state("idle");
        fail(
          e.name === "NotAllowedError"
            ? "Allow microphone access in your browser settings, or type your answer."
            : "No microphone available. Check your input device or type instead.",
        );
      }
    }
  }
  function stop() {
    const r = ref.current;
    if (r.rec?.state === "recording") {
      r.rec.stop();
      close(r);
    }
  }
  return (
    <div className="voice">
      {hosted && (
        <small className="examformat">
          Recording sends audio to Gemini for transcription · 2 minute limit
        </small>
      )}
      {recording && <canvas ref={canvas} width="240" height="48" />}
      <div className="row center">
        {question && (
          <button className="outline" disabled={busy} onClick={speak}>
            <Volume2 />
            {reading ? "Stop reading" : "Read aloud"}
          </button>
        )}
        <button
          className={recording ? "red" : ""}
          disabled={busy && !recording}
          onClick={recording ? stop : start}
        >
          {recording ? (
            <>
              <Square size={15} fill="currentColor" />
              Stop · {seconds}s
            </>
          ) : busy ? (
            <>
              <LoaderCircle className="spin" />
              {phase === "asking" ? "Allow microphone" : "Transcribing…"}
            </>
          ) : (
            <>
              <Mic />
              {url ? "Record again" : "Start recording"}
            </>
          )}
        </button>
      </div>
      {url && !recording && (
        <div className="row center">
          <audio
            ref={player}
            controls
            src={url}
            onPlay={() => {
              window.speechSynthesis?.cancel();
              read(false);
            }}
          />
          {error && (
            <button
              disabled={busy}
              className="ghost"
              onClick={() => transcribe(ref.current)}
            >
              <RotateCcw />
              Retry transcription
            </button>
          )}
        </div>
      )}
      {!hosted && cloud && lang !== "en" && !busy && (
        <label className="inline second">
          <input
            type="checkbox"
            checked={compare}
            onChange={(e) => Compare(e.target.checked)}
          />
          Also send new recordings for this question to Gemini to compare
          transcripts
        </label>
      )}
      {!hosted && url && cloud && !busy && (
        <div className="second">
          {alternative ? (
            <>
              <small>Gemini transcript</small>
              <p>{alternative}</p>
              <button
                className="outline"
                onClick={() => {
                  onText({ ...original, text: alternative });
                  Alt("");
                }}
              >
                Use this transcript
              </button>
            </>
          ) : (
            <button
              className="ghost"
              onClick={() => transcribe(ref.current, true)}
            >
              Send audio to Gemini for a second transcript
            </button>
          )}
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
// Transcode browser-specific recordings to mono PCM before the hosted upload.
async function uploadWav(blob) {
  const context = new OfflineAudioContext(1, 1, 16000);
  const decoded = await context.decodeAudioData(await blob.arrayBuffer());
  const samples = decoded.getChannelData(0);
  if (samples.length > 1984000)
    throw Error("Recording too long. Try a shorter answer.");
  const bytes = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(bytes);
  function label(offset, text) {
    for (let i = 0; i < text.length; i++)
      v.setUint8(offset + i, text.charCodeAt(i));
  }
  label(0, "RIFF");
  v.setUint32(4, bytes.byteLength - 8, true);
  label(8, "WAVEfmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true);
  v.setUint32(28, 32000, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  label(36, "data");
  v.setUint32(40, bytes.byteLength - 44, true);
  for (let i = 0; i < samples.length; i++)
    v.setInt16(44 + 2 * i, Math.max(-1, Math.min(1, samples[i])) * 32767, true);
  return new Blob([bytes], { type: "audio/wav" });
}
