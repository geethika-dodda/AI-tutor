# Orbit — Science AI Tutor

A science-focused AI tutor with a React interface, FastAPI backend, and a locally running Qwen model through Ollama.

## Features

- Physics, Chemistry, and Biology learning space
- Guided and direct teaching styles
- Chat interface with conversation history
- Local inference through Ollama (no paid model API required)

## Requirements

- Python 3.10+
- Node.js 18+
- Ollama with the \`qwen3.5:4b\` model downloaded

## Run locally

### 1. Start Ollama

Make sure Ollama is running, then run:

\`\`\`bash
ollama run qwen3.5:4b
\`\`\`

### 2. Start the backend

Open a terminal:

\`\`\`bash
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
\`\`\`

### 3. Start the frontend

Open a second terminal in the repository root:

\`\`\`bash
npm install
npm run dev
\`\`\`

Open the local URL printed by Vite, normally http://localhost:5173.

The frontend sends requests to http://127.0.0.1:8000/chat. The FastAPI backend is configured to allow the Vite development origin.

## Architecture

Browser (React + Vite) → FastAPI (/chat) → Ollama API → qwen3.5:4b

The model runs locally on the machine hosting Ollama. The application is currently configured for local demonstration; a public deployment requires hosting the backend and model on a reachable server.

## Project structure

- \`src/\` — React frontend
- \`backend/\` — FastAPI API that calls Ollama
- \`DATASET_GUIDE.md\` — guidance for preparing science learning data
- \`EVALUATION_GUIDE.md\` — evaluation notes
- \`PROJECT_PLAN.md\` — project roadmap
