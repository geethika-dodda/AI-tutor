import os
from typing import Literal

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field

OLLAMA_CHAT_URL = "http://127.0.0.1:11434/api/chat"
MODEL = "qwen3.5:4b"
DEFAULT_ORIGINS = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173"

app = FastAPI(title="Science AI Tutor API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in os.getenv("FRONTEND_ORIGINS", DEFAULT_ORIGINS).split(",") if origin.strip()],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)


class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=10000)


class ChatRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    message: str = Field(min_length=1, max_length=10000)
    history: list[ChatMessage] = Field(default_factory=list, max_length=20)


class ChatResponse(BaseModel):
    response: str


@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest) -> ChatResponse:
    messages = [message.model_dump() for message in request.history]
    messages.append({"role": "user", "content": request.message})

    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(180.0, connect=5.0)) as client:
            result = await client.post(
                OLLAMA_CHAT_URL,
                json={
                    "model": MODEL,
                    "messages": messages,
                    "think": False,
                    "stream": False,
                    "keep_alive": "15m",
                    "options": {
                        "num_predict": 192,
                        "temperature": 0.4,
                    },
                },
            )
            result.raise_for_status()
            data = result.json()
    except httpx.TimeoutException as exc:
        raise HTTPException(status_code=504, detail="Ollama took too long to respond.") from exc
    except httpx.HTTPStatusError as exc:
        raise HTTPException(status_code=502, detail="Ollama rejected the request. Check that qwen3.5:4b is available locally.") from exc
    except httpx.RequestError as exc:
        raise HTTPException(status_code=503, detail="Cannot reach Ollama. Make sure it is running on this computer.") from exc
    except ValueError as exc:
        raise HTTPException(status_code=502, detail="Ollama returned an invalid response.") from exc

    content = data.get("message", {}).get("content") if isinstance(data, dict) and isinstance(data.get("message"), dict) else None
    if not isinstance(content, str) or not content.strip():
        raise HTTPException(status_code=502, detail="Ollama returned an empty or invalid response.")
    return ChatResponse(response=content)
