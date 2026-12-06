# Lemme Help — Your Science Study Space

Lemme Help is a science-focused AI tutor built to make learning feel more approachable. Students can explore **Physics, Chemistry, and Biology** with a conversational interface powered by a locally run Qwen model.

> **Project status:** Working local prototype. The current version uses application-level teaching instructions with Qwen 3.5 4B through Ollama. The model has **not been fine-tuned** yet.

## What it does

- **Three science subjects:** switch between Physics, Chemistry, and Biology.
- **Two learning styles:**
  - **Guided:** uses hints, questions, and smaller steps to help a learner reason through an idea.
  - **Direct:** gives a clearer, more immediate explanation with steps and examples.
- **Conversation context:** sends recent chat history so follow-up questions make sense.
- **Interactive follow-ups:** ask for a simpler explanation, a real-world example, or a quick understanding check after an answer.
- **Quick-start prompts:** starter questions change with the selected science subject.
- **Local inference:** calls Ollama on the same computer instead of using a paid hosted model API.
- **Responsive interface:** a dark, focused learning space designed for desktop and smaller screens.

## Tech stack

| Layer | Technology | Role |
|---|---|---|
| Frontend | React + Vite | User interface and chat experience |
| Backend | Python + FastAPI | Validates requests and connects the UI to the model |
| Local model runtime | Ollama | Runs the language model locally |
| Language model | Qwen 3.5 4B | Generates tutoring responses |

## How it works

```text
Student
  ↓
React interface (Vite)
  ↓  POST /chat
FastAPI backend
  ↓  Ollama /api/chat
Qwen 3.5 4B
  ↓
Tutor response shown in the interface
```

The frontend sends a `message` and recent `history` to the backend. The backend forwards those messages to Ollama and returns the model's response.

## Run the project locally

### Requirements

- Windows, macOS, or Linux
- Python 3.10 or newer
- Node.js 18 or newer (includes npm)
- [Ollama](https://ollama.com/) installed
- The `qwen3.5:4b` model pulled in Ollama

### 1. Get the project

```bash
git clone https://github.com/geethika-dodda/AI-tutor.git
cd AI-tutor
```

### 2. Download the model

Make sure Ollama is running, then run:

```bash
ollama pull qwen3.5:4b
```

### 3. Start the backend

Open a terminal in the project folder:

**Windows Command Prompt**
```cmd
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

**macOS / Linux**
```bash
cd backend
python3 -m pip install -r requirements.txt
python3 -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Keep this terminal open. The API is available at [http://127.0.0.1:8000](http://127.0.0.1:8000), and the interactive API documentation is at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

### 4. Start the frontend

Open a **second terminal** in the repository root (the folder containing `package.json`):

```bash
npm install
npm run dev
```

Open the local address printed by Vite, usually [http://localhost:5173](http://localhost:5173).

Keep both the backend and frontend terminals open while using the app. Ollama must also be running.

### Optional: configure the backend URL

By default, the frontend connects to `http://127.0.0.1:8000`. To use another backend URL, create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Restart Vite after changing the environment file.

## API

### `POST /chat`

Example request:

```json
{
  "message": "Explain why the sky looks blue.",
  "history": []
}
```

Example response:

```json
{
  "response": "The sky looks blue mainly because ..."
}
```

The backend validates the request, sends it to Ollama using the configured `qwen3.5:4b` model, and returns the generated text.

## Project structure

```text
AI-tutor/
├── backend/
│   ├── main.py              # FastAPI endpoint and Ollama connection
│   └── requirements.txt     # Python dependencies
├── src/
│   ├── App.jsx              # React application and chat behaviour
│   ├── main.jsx             # React entry point
│   └── styles.css           # Interface styling
├── index.html
├── package.json
├── vite.config.js
├── DATASET_GUIDE.md
├── EVALUATION_GUIDE.md
└── PROJECT_PLAN.md
```

## Current scope and limitations

- This is a **local demonstration**, not a hosted public AI service.
- The browser UI, FastAPI server, Ollama runtime, and model need to be available on the computer running the app.
- A public website would also need a publicly reachable backend and model runtime. Publishing only the React frontend would not make a locally running Ollama model accessible to other people.
- The current tutor behaviour is guided by prompts in the application. Fine-tuning, student accounts, saved progress, syllabus alignment, and persistent learning analytics are not implemented in this prototype.
- Model responses can be incorrect. Important scientific claims should be checked against trusted learning material.

## Evaluation and demo

For a reviewer, the most useful demonstration is a short recording of the app running locally. Show the subject selection, switch between Guided and Direct modes, ask a science question, and show the answer generated by Qwen. The source code and reproduction steps are available in this repository.

## Future improvements

- Build a small, reviewed science question set and evaluate response quality.
- Add structured hints and short post-lesson checks.
- Track learning progress with an explicit, privacy-conscious storage design.
- Explore fine-tuning only after building and evaluating a reliable dataset.

---

Built as a local-first science learning prototype.
