"""Single Vercel ASGI function for /api/* requests."""

import os

os.environ["VERCEL"] = "1"
from app import app
