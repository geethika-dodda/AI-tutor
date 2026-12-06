# AI-tutor

A science tutor frontend with a FastAPI backend that forwards questions to your local Ollama model (`qwen3.5:4b`).

## Run locally on Windows

Use Node.js 20.9 or newer, Python, and a running Ollama installation with the model already installed. In PowerShell, from the project folder:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

In a second PowerShell window in the same folder:

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`. The Next.js server forwards chat requests to FastAPI at `http://127.0.0.1:8000/chat`, and FastAPI calls Ollama at `http://127.0.0.1:11434/api/chat`. Conversation history is kept in the current browser session and is cleared when the page reloads.

## Hosting

The website can build on Vercel, but a Vercel server cannot reach Ollama on your Windows computer through `localhost`. A separately reachable backend is required for hosted chat; `TUTOR_BACKEND_URL` can point the Next.js server to its `/chat` endpoint. Do not expose the current unauthenticated FastAPI endpoint to the public internet: secure the backend and add access control and rate limiting before enabling public use.
