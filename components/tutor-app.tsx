"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowDownLeft, ArrowRight, ArrowUp, Atom, BookOpen, CircleHelp, FlaskConical, Lightbulb, MessageCircle, Plus, Sparkles } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };

const prompts = [
  { icon: Atom, label: "Break it down", text: "Explain photosynthesis in simple terms" },
  { icon: FlaskConical, label: "Explore a concept", text: "Why do chemical reactions happen?" },
  { icon: Lightbulb, label: "Think it through", text: "Help me understand Newton’s laws" },
];

export function TutorApp() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = input.trim();
    if (!question || loading) return;
    const history = messages.slice(-20);
    setMessages((current) => [...current, { role: "user", content: question }]);
    setInput("");
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question, history }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || "Something went wrong. Please try again.");
      setMessages((current) => [...current, { role: "assistant", content: result.response }]);
    } catch (err) {
      setMessages((current) => current.slice(0, -1));
      setInput(question);
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  function choosePrompt(text: string) {
    setInput(text);
    setError("");
    inputRef.current?.focus();
  }

  function newConversation() {
    setMessages([]);
    setInput("");
    setError("");
    inputRef.current?.focus();
  }

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Study companion sidebar">
        <div className="brand"><span className="brand-mark"><Atom size={23} strokeWidth={1.8} /></span><span>lemehelp<span className="brand-period">.</span><small>YOUR STUDY COMPANION</small></span></div>
        <button className="new-chat" type="button" onClick={newConversation} disabled={loading}><Plus size={17} /> New conversation</button>
        <div className="sidebar-section"><span className="side-label">YOUR SPACE</span><div className="side-active"><MessageCircle size={17} /> Science tutor <ArrowRight size={15} className="side-arrow" /></div><p className="side-note">A little curiosity goes a long way.</p></div>
        <div className="sidebar-bottom"><div className="sidebar-card"><Sparkles size={19} /><strong>Learning, at your pace.</strong><p>Ask the questions. Make the connections. You&apos;ve got this.</p></div><div className="local-note">Designed for local Ollama</div></div>
      </aside>
      <main className="main-area">
        <header className="topbar"><div className="breadcrumb"><span>YOUR STUDY SPACE</span><span className="slash">/</span><strong>Science tutor</strong></div><div className="top-status">LOCAL MODEL <span className="status-divider">·</span> Qwen 3.5</div></header>
        <section className="workspace" aria-label="Science tutor chat">
          <div className="workspace-inner">
            <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR SCIENCE COMPANION</div><h1>Let&apos;s figure it out<span>.</span></h1><p>Big questions, small steps. What are you curious about today?</p></div><div className="heading-icon" aria-hidden="true"><Atom size={33} strokeWidth={1.3} /></div></div>
            <div className="chat-panel">
              <div className="chat-header"><div className="chat-title"><span className="tutor-avatar"><Sparkles size={19} /></span><span><strong>Science tutor</strong><small>Here to help you understand</small></span></div><span className="chat-tag">STUDY SESSION</span></div>
              <div className="conversation" aria-live="polite" aria-busy={loading}>
                {messages.length === 0 ? <div className="welcome"><span className="welcome-icon"><BookOpen size={22} /></span><h2>Every great discovery<br />starts with a question.</h2><p>Whether it&apos;s a tricky concept or a quick question,<br className="desktop-break" /> I&apos;m here to work through it with you.</p><div className="starter-label"><ArrowDownLeft size={15} /> NOT SURE WHERE TO START?</div><div className="prompt-grid">{prompts.map(({ icon: Icon, label, text }) => <button key={label} type="button" onClick={() => choosePrompt(text)} className="prompt"><Icon size={18} /><span><strong>{label}</strong><small>{text}</small></span><ArrowRight size={15} className="prompt-arrow" /></button>)}</div></div> : <div className="messages">{messages.map((message, index) => <article key={`${index}-${message.role}`} className={`message ${message.role}`}><span className="message-avatar">{message.role === "assistant" ? <Sparkles size={16} /> : "Y"}</span><div><strong>{message.role === "assistant" ? "Science tutor" : "You"}</strong><p>{message.content}</p></div></article>)}{loading && <div className="thinking" role="status"><span className="spinner" /> Thinking through your question...</div>}</div>}
              </div>
              <div className="composer-area">{error && <div className="error" role="alert"><CircleHelp size={17} />{error}</div>}<form className="composer" onSubmit={send}><label className="sr-only" htmlFor="question">Ask a science question</label><textarea ref={inputRef} id="question" rows={1} maxLength={10000} value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={handleKeyDown} placeholder="Ask me anything about science..." disabled={loading} /><button className="send" type="submit" aria-label="Send message" disabled={!input.trim() || loading}><ArrowUp size={20} /></button></form><div className="composer-hint"><span>Press Enter to send <span className="hint-dot">·</span> Shift + Enter for a new line</span><span>YOUR QUESTIONS ARE WELCOME HERE</span></div></div>
            </div>
            <footer className="footer"><span>MADE FOR CURIOUS MINDS</span><span>One question at a time. <span className="footer-star">✳</span></span></footer>
          </div>
        </section>
      </main>
    </div>
  );
}
