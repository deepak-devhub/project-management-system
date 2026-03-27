#!/usr/bin/env python
import os
import sys
import subprocess
from dotenv import load_dotenv

load_dotenv()

port = os.getenv("PORT", "8000")

print(f"🚀 Starting FastAPI server on port {port}...")

try:
    subprocess.run(
        [sys.executable, "-m", "uvicorn", "app.main:app", "--reload", "--host", "0.0.0.0", "--port", port],
        check=True,
    )
except KeyboardInterrupt:
    print("\n✋ Server stopped")
    sys.exit(0)
