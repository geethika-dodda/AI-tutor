import { NextResponse } from "next/server";

export const maxDuration = 180;

type Message = { role: "user" | "assistant"; content: string };

function validMessage(value: unknown): value is Message {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (item.role === "user" || item.role === "assistant") && typeof item.content === "string" && item.content.trim().length > 0 && item.content.length <= 10000;
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    const body = await request.text();
    if (body.length > 220000) return NextResponse.json({ detail: "Message history is too large." }, { status: 413 });
    payload = JSON.parse(body);
  } catch {
    return NextResponse.json({ detail: "Invalid request." }, { status: 400 });
  }
  if (!payload || typeof payload !== "object") return NextResponse.json({ detail: "Invalid request." }, { status: 400 });
  const { message, history } = payload as Record<string, unknown>;
  if (typeof message !== "string" || !message.trim() || message.length > 10000 || !Array.isArray(history) || history.length > 20 || !history.every(validMessage)) {
    return NextResponse.json({ detail: "Please enter a valid message and conversation history." }, { status: 400 });
  }

  const backendUrl = process.env.TUTOR_BACKEND_URL || "http://127.0.0.1:8000/chat";
  try {
    const response = await fetch(backendUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history }),
      signal: AbortSignal.timeout(180000),
      cache: "no-store",
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      return NextResponse.json({ detail: typeof data?.detail === "string" ? data.detail : "The tutor backend could not answer the request." }, { status: response.status });
    }
    if (typeof data?.response !== "string" || !data.response.trim()) {
      return NextResponse.json({ detail: "The tutor backend returned an invalid response." }, { status: 502 });
    }
    return NextResponse.json({ response: data.response });
  } catch {
    return NextResponse.json({ detail: "Could not reach the tutor backend. Run FastAPI and Ollama on the same computer as the website server." }, { status: 503 });
  }
}
