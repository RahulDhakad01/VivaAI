#!/bin/sh
set -eu
cd "$(dirname "$0")"
PYTHON=${PYTHON:-/opt/anaconda3/bin/python}
[ -x "$PYTHON" ] || PYTHON=python3
exec "$PYTHON" -m uvicorn app:app --host 127.0.0.1 --port "${PORT:-8018}"
