import React, { useEffect, useRef, useState } from "react";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

const subjects = [
  { name: "Physics", symbol: "⌁", description: "Motion, energy & the universe" },
  { name: "Chemistry", symbol: "⚗", description: "Matter, reactions & elements" },
  { name: "Biology", symbol: "✿", description: "Life, cells & living systems" }
];

const suggestionsBySubject = {
  Physics: [
    { eyebrow: "START WITH THE BASICS", title: "Make a concept click", prompt: "Explain Newton's laws of motion with simple everyday examples." },
    { eyebrow: "FOLLOW YOUR CURIOSITY", title: "Ask a why question", prompt: "Why does the sky look blue? Explain the science behind it." },
    { eyebrow: "THINK IT THROUGH", title: "Try a challenge", prompt: "Ask me a conceptual question about electric circuits, one step at a time." }
  ],
  Chemistry: [
    { eyebrow: "START WITH THE BASICS", title: "Make a concept click", prompt: "Explain acids and bases with simple examples from everyday life." },
    { eyebrow: "FOLLOW YOUR CURIOSITY", title: "Ask a why question", prompt: "Why does salt dissolve in water? Explain what happens at the particle level." },
    { eyebrow: "THINK IT THROUGH", title: "Try a challenge", prompt: "Ask me a challenging conceptual question about chemical bonding, one step at a time." }
  ],
  Biology: [
    { eyebrow: "START WITH THE BASICS", title: "Make a concept click", prompt: "Explain photosynthesis in simple steps, including what plants need and what they produce." },
    { eyebrow: "FOLLOW YOUR CURIOSITY", title: "Ask a why question", prompt: "Why do we need sleep? Explain the biology in an accessible way." },
    { eyebrow: "THINK IT THROUGH", title: "Try a challenge", prompt: "Ask me a conceptual question about cell organelles, one step at a time." }
  ]
};

function App() {
  const [subject, setSubject] = useState("Physics");
  const [mode, setMode] = useState("Guided");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  function chooseSubject(nextSubject) {
    if (nextSubject === subject) return;
    setSubject(nextSubject);
    setMessages([]);
    setInput("");
    setError("");
    requestIdRef.current += 1;
    setLoading(false);
  }

  function startNewChat() {
    requestIdRef.current += 1;
    setMessages([]);
    setInput("");
    setError("");
    setLoading(false);
    inputRef.current?.focus();
  }

  async function sendMessage(text) {
    const question = text.trim();
    if (!question || loading) return;

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setError("");
    setInput("");
    if (inputRef.current) inputRef.current.style.height = "auto";

    const history = messages.slice(-20).map((item) => ({
      role: item.role,
      content: item.content
    }));

    setMessages((current) => current.concat([{ role: "user", content: question }]));
    setLoading(true);

    const teachingStyle = mode === "Guided"
      ? "Use a guided teaching style. Start by checking the learner's thinking or giving a small hint. Break difficult ideas into manageable steps. Do not reveal a full solution immediately unless the learner asks or is stuck. Correct misconceptions kindly."
      : "Use a direct teaching style. Give a clear explanation, the key idea, the necessary steps, and one useful example.";

    const tutorInstruction =
      "You are Lemme Help, a patient science tutor. The selected subject is " + subject + ". " +
      "Keep the conversation focused on Physics, Chemistry, and Biology. " + teachingStyle +
      " Use accessible language, explain technical terms, and use equations when useful. " +
      "If a question is outside science, briefly explain that this tutor focuses on science and invite a science question.";

    try {
      const response = await fetch(API_BASE + "/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: tutorInstruction + "\n\nStudent question: " + question,
          history
        })
      });

      let data;
      try {
        data = await response.json();
      } catch {
        throw new Error("The tutor server returned an unreadable response.");
      }

      if (!response.ok) {
        throw new Error(data.detail || "The tutor server returned an error (" + response.status + ").");
      }
      if (typeof data.response !== "string" || !data.response.trim()) {
        throw new Error("The tutor returned an empty answer. Please try again.");
      }

      if (requestId === requestIdRef.current) {
        setMessages((current) => current.concat([{ role: "assistant", content: data.response.trim() }]));
      }
    } catch (err) {
      if (requestId === requestIdRef.current) {
        const message = err instanceof TypeError
          ? "Couldn't reach the tutor. Check that the FastAPI backend and Ollama are running."
          : (err.message || "Something went wrong. Please try again.");
        setError(message);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
        inputRef.current?.focus();
      }
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(input);
  }

  async function copyMessage(text) {
    try {
      await navigator.clipboard.writeText(text);
      setError("");
    } catch {
      setError("Copy is unavailable in this browser.");
    }
  }

  const suggestions = suggestionsBySubject[subject];
  const selectedSubject = subjects.find((item) => item.name === subject) || subjects[0];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" type="button" onClick={startNewChat} aria-label="Lemme Help home">
          <span className="brand-mark">L</span>
          <span className="brand-copy">
            <span className="brand-name">Lemme Help</span>
            <span className="brand-caption">YOUR SCIENCE STUDY SPACE</span>
          </span>
        </button>

        <button className="new-chat" onClick={startNewChat} type="button">
          <span className="plus-icon">＋</span>
          <span>New conversation</span>
          <span className="shortcut">↵</span>
        </button>

        <div className="side-section">
          <div className="side-label">YOUR SUBJECTS</div>
          <nav className="subject-nav" aria-label="Choose a science subject">
            {subjects.map((item) => (
              <button
                className={"nav-subject " + (subject === item.name ? "active" : "")}
                key={item.name}
                onClick={() => chooseSubject(item.name)}
                type="button"
                aria-pressed={subject === item.name}
              >
                <span className="nav-symbol">{item.symbol}</span>
                <span className="nav-text">{item.name}</span>
                {subject === item.name && <span className="nav-active-dot" />}
              </button>
            ))}
          </nav>
        </div>

        <div className="sidebar-tip">
          <span className="tip-star">✦</span>
          <p>Good questions lead to better understanding.</p>
          <span className="tip-small">Stay curious. Take your time.</span>
        </div>

        <div className="sidebar-bottom">
          <div className="profile-icon">L</div>
          <div className="profile-copy">
            <div className="profile-name">Lemme Help</div>
            <div className="profile-caption">Powered by local AI</div>
          </div>
          <span className="privacy-dot" title="Local model configuration" />
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="mobile-brand">
            <span className="brand-mark small">L</span>
            <span>Lemme Help</span>
          </div>
          <div className="topbar-context">
            <label className="topbar-subject-control">
              <span className="sr-only">Choose subject</span>
              <select
                value={subject}
                onChange={(event) => chooseSubject(event.target.value)}
                aria-label="Choose science subject"
              >
                {subjects.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
              </select>
            </label>
            <span className="topbar-divider">/</span>
            <span>Science tutor</span>
          </div>
          <div className="model-status">
            <span className="status-light" />
            <span>QWEN 3.5 · LOCAL</span>
          </div>
        </header>

        <section className={"workspace " + (messages.length ? "has-messages" : "")}>
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="eyebrow"><span className="eyebrow-line" /> A LITTLE HELP GOES A LONG WAY</div>
              <h1>What are we<br /><span>figuring out today?</span></h1>
              <p className="welcome-copy">
                Science is full of fascinating questions. Bring yours here and work through the answers, one idea at a time.
              </p>
              <div className="subject-description">
                <span className="subject-description-icon">{selectedSubject.symbol}</span>
                <span>{selectedSubject.description}</span>
                <span className="subject-description-dot" />
                <span>3 subjects to explore</span>
              </div>

              <div className="welcome-controls">
                <div className="subject-picker">
                  <div className="section-caption">PICK A SUBJECT</div>
                  <div className="subject-options">
                    {subjects.map((item) => (
                      <button
                        className={"subject-chip " + (subject === item.name ? "active" : "")}
                        key={item.name}
                        onClick={() => chooseSubject(item.name)}
                        type="button"
                        aria-pressed={subject === item.name}
                      >
                        <span className="subject-symbol">{item.symbol}</span>
                        {item.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mode-picker">
                  <div className="section-caption">HOW WOULD YOU LIKE TO LEARN?</div>
                  <div className="mode-switch" role="group" aria-label="Teaching style">
                    <button className={mode === "Guided" ? "selected" : ""} onClick={() => setMode("Guided")} type="button" aria-pressed={mode === "Guided"}>
                      <span>↗</span> Guided
                    </button>
                    <button className={mode === "Direct" ? "selected" : ""} onClick={() => setMode("Direct")} type="button" aria-pressed={mode === "Direct"}>
                      <span>≡</span> Direct
                    </button>
                  </div>
                  <p className="mode-description">
                    {mode === "Guided" ? "Hints and questions help you discover the answer." : "Clear explanations and worked examples, straight away."}
                  </p>
                </div>
              </div>

              <div className="suggestions-heading">
                <span className="section-caption">A FEW PLACES TO START</span>
                <span className="suggestions-hint">Choose a prompt or write your own</span>
              </div>
              <div className="suggestion-grid">
                {suggestions.map((item, index) => (
                  <button className="suggestion-card" key={item.title} onClick={() => sendMessage(item.prompt)} type="button">
                    <span className="suggestion-number">0{index + 1}</span>
                    <span className="suggestion-eyebrow">{item.eyebrow}</span>
                    <span className="suggestion-title">{item.title}</span>
                    <span className="suggestion-prompt">{item.prompt}</span>
                    <span className="suggestion-arrow">↗</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="conversation">
              <div className="conversation-heading">
                <div>
                  <div className="section-caption">YOUR LEARNING SESSION</div>
                  <h2>{subject} <span>·</span> Let's work it out</h2>
                </div>
                <button className="text-button" onClick={startNewChat} type="button">＋ New chat</button>
              </div>

              <div className="conversation-mode">
                <span className="section-caption">LEARNING STYLE</span>
                <div className="mode-switch compact" role="group" aria-label="Teaching style">
                  <button className={mode === "Guided" ? "selected" : ""} onClick={() => setMode("Guided")} type="button" aria-pressed={mode === "Guided"}>Guided</button>
                  <button className={mode === "Direct" ? "selected" : ""} onClick={() => setMode("Direct")} type="button" aria-pressed={mode === "Direct"}>Direct</button>
                </div>
              </div>

              {messages.map((item, index) => (
                <article className={"message-row " + item.role} key={index}>
                  <div className={"message-avatar " + (item.role === "assistant" ? "assistant-avatar" : "")}>
                    {item.role === "assistant" ? "L" : "Y"}
                  </div>
                  <div className="message-content">
                    <div className="message-meta">
                      <span className="message-author">{item.role === "assistant" ? "LEMME HELP" : "YOU"}</span>
                      {item.role === "assistant" && (
                        <button className="copy-button" onClick={() => copyMessage(item.content)} type="button">Copy answer</button>
                      )}
                    </div>
                    <div className="message-text">{item.content}</div>
                    {item.role === "assistant" && index === messages.length - 1 && !loading && (
                      <div className="followup-actions">
                        <span className="followup-label">KEEP EXPLORING</span>
                        <button type="button" onClick={() => sendMessage("Can you explain that in simpler words?")}>Explain more simply <span>↗</span></button>
                        <button type="button" onClick={() => sendMessage("Show me a real-world example of this.")}>Give an example <span>↗</span></button>
                        <button type="button" onClick={() => sendMessage("Give me one short question to check my understanding.")}>Quiz me <span>↗</span></button>
                      </div>
                    )}
                  </div>
                </article>
              ))}

              {loading && (
                <div className="message-row assistant">
                  <div className="message-avatar assistant-avatar">L</div>
                  <div className="message-content">
                    <div className="message-meta"><span className="message-author">LEMME HELP</span></div>
                    <div className="thinking"><span /><span /><span /> Thinking through your question…</div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </section>

        <div className="composer-area">
          {error && (
            <div className="error-message" role="alert">
              <span>{error}</span>
              <button onClick={() => setError("")} type="button" aria-label="Dismiss error">×</button>
            </div>
          )}
          <form className="composer" onSubmit={handleSubmit}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(event) => {
                setInput(event.target.value);
                event.target.style.height = "auto";
                event.target.style.height = Math.min(event.target.scrollHeight, 116) + "px";
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder={"Ask a " + subject.toLowerCase() + " question…"}
              rows={1}
              aria-label="Your science question"
              disabled={loading}
            />
            <button className="send-button" type="submit" disabled={loading || !input.trim()} aria-label="Send question">
              {loading ? <span className="send-loading" /> : "↑"}
            </button>
          </form>
          <div className="composer-footer">
            <span><span className="footer-spark">✦</span> You're here to learn, not to get everything right first try.</span>
            <span className="footer-shortcut">ENTER TO SEND <i>·</i> SHIFT + ENTER FOR A NEW LINE</span>
          </div>
          <div className="local-note"><span className="privacy-dot" /> Running locally on your computer</div>
        </div>
      </main>
    </div>
  );
}

export default App;