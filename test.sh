#!/bin/sh
set -eu
export PORT=18018
tmp=$(mktemp -d)
export VIVA_DB="$tmp/test.sqlite"
./run.sh > "$tmp/server.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; tail -12 "$tmp/server.log"; rm -rf "$tmp"' EXIT
for i in $(seq 1 60); do curl -sf http://127.0.0.1:$PORT/api/home >/dev/null && break; sleep .2; done
kill -0 "$pid"
say -v Aman -o "$tmp/test.aiff" "A primary key uniquely identifies each row in a database table. It cannot contain null values."
ffmpeg -loglevel error -i "$tmp/test.aiff" -ar 48000 "$tmp/test.wav"
/opt/anaconda3/bin/python test_marking.py
/opt/anaconda3/bin/python test_storage.py
/opt/anaconda3/bin/python checks.py "$tmp/test.wav"
node teacher.mjs
node test.mjs "$tmp/test.wav"
