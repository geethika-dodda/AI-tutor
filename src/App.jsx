import React, { useEffect, useRef, useState } from "react";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

const subjects = ["Physics", "Chemistry", "Biology"];

const suggestions = [
  { icon: "✦", title: "Understand a concept", prompt: "Explain Newton's laws of motion with a simple real-life example." },
  { icon: "⌁", title: "Explore a question", prompt: "Why does the sky appear blue? Explain the science behind it." },
  { icon: "◎", title: "Try a challenge", prompt: "Give me a challenging conceptual question about chemical bonding." }
];

function App() {
  const [subject, setSubject] = useState("Physics");
  const [mode, setMode] = useState("Guided");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  async function sendMessage(text) {
    const question = text.trim();
    if (!question || loading) return;

    setError("");
    setInput("");
    const history = messages.slice(-20).map(function (item) {
      return { role: item.role, content: item.content };
    });
    setMessages(function (current) {
      return current.concat([{ role: "user", content: question }]);
    });
    setLoading(true);

    const teachingStyle = mode === "Guided"
      ? "Teach with guided questions and small hints. Help the learner think before revealing a complete solution. Correct misconceptions kindly."
      : "Give a clear, direct explanation with the key idea, steps, and a useful example.";

    const tutorInstruction =
      "You are Orbit, a patient science tutor for a student. The selected subject is " + subject + ". " +
      "Stay focused on Physics, Chemistry, or Biology. " + teachingStyle +
      " Use simple language, explain technical terms, and use equations only when they help. " +
      "If a question is outside science, briefly explain that this tutor is focused on science.";

    try {
      const response = await fetch(API_BASE + "/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: tutorInstruction + "\n\nStudent question: " + question,
          history: history
        })
      });

      let data = {};
      try {
        data = await response.json();
      } catch {
        throw new Error("The server returned an unreadable response.");
      }

      if (!response.ok) {
        throw new Error(data.detail || ("The tutor server returned error " + response.status + "."));
      }
      if (typeof data.response !== "string" || !data.response.trim()) {
        throw new Error("The tutor returned an empty answer. Please try again.");
      }

      setMessages(function (current) {
        return current.concat([{ role: "assistant", content: data.response.trim() }]);
      });
    } catch (err) {
      setError(err.message || "Couldn't connect to the tutor.");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(input);
  }

  function startNewChat() {
    setMessages([]);
    setInput("");
    setError("");
    setLoading(false);
    inputRef.current?.focus();
  }

  async function copyMessage(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setError("Copy is unavailable in this browser.");
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">O</div>
          <div>
            <div className="brand-name">orbit</div>
            <div className="brand-caption">SCIENCE LEARNING SPACE</div>
          </div>
        </div>

        <button className="new-chat" onClick={startNewChat} type="button">
          <span>＋</span> New conversation
        </button>

        <div className="side-label">YOUR LEARNING SPACE</div>
        <div className="side-note">
          <span className="live-dot" />
          Local AI tutor
        </div>
        <div className="side-spacer" />
        <div className="sidebar-bottom">
          <div className="avatar">S</div>
          <div>
            <div className="profile-name">Science student</div>
            <div className="profile-caption">Keep curious. Keep learning.</div>
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark small">O</span> orbit</div>
          <div className="connection"><span className="live-dot" /> LOCAL MODEL</div>
        </header>

        <section className={"workspace " + (messages.length ? "has-messages" : "")}>
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="eyebrow"><span /> YOUR PERSONAL SCIENCE COMPANION</div>
              <h1>Curiosity starts<br /><span>with a question.</span></h1>
              <p className="welcome-copy">Learn science at your pace. Ask, explore, make mistakes, and understand the why behind every idea.</p>

              <div className="subject-picker">
                <div className="section-caption">CHOOSE YOUR SUBJECT</div>
                <div className="subject-options">
                  {subjects.map(function (item) {
                    return (
                      <button
                        className={"subject-chip " + (subject === item ? "active" : "")}
                        key={item}
                        onClick={function () { setSubject(item); }}
                        type="button"
                      >
                        <span className="subject-symbol">{item === "Physics" ? "⌁" : item === "Chemistry" ? "⚗" : "✿"}</span>
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="suggestion-grid">
                {suggestions.map(function (item) {
                  return (
                    <button className="suggestion-card" key={item.title} onClick={function () { sendMessage(item.prompt); }} type="button">
                      <span className="suggestion-icon">{item.icon}</span>
                      <span className="suggestion-title">{item.title}</span>
                      <span className="suggestion-prompt">{item.prompt}</span>
                      <span className="suggestion-arrow">↗</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="conversation">
              <div className="conversation-heading">
                <div>
                  <div className="section-caption">YOUR SESSION</div>
                  <h2>{subject} exploration</h2>
                </div>
                <button className="text-button" onClick={startNewChat} type="button">＋ New chat</button>
              </div>
              {messages.map(function (item, index) {
                return (
                  <article className={"message-row " + item.role} key={index}>
                    <div className="message-avatar">{item.role === "assistant" ? "O" : "S"}</div>
                    <div className="message-content">
                      <div className="message-author">{item.role === "assistant" ? "ORBIT" : "YOU"}</div>
                      <div className="message-text">{item.content}</div>
                      {item.role === "assistant" && (
                        <button className="copy-button" onClick={function () { copyMessage(item.content); }} type="button">Copy answer</button>
                      )}
                    </div>
                  </article>
                );
              })}
              {loading && (
                <div className="message-row assistant">
                  <div className="message-avatar">O</div>
                  <div className="message-content">
                    <div className="message-author">ORBIT</div>
                    <div className="thinking"><span /><span /><span /> Thinking through your question…</div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </section>

        <div className="composer-area">
          {error && <div className="error-message">{error} <button onClick={function () { setError(""); }} type="button">Dismiss</button></div>}
          {messages.length > 0 && (
            <div className="mode-row">
              <span className="section-caption">TEACHING STYLE</span>
              <div className="mode-switch">
                <button className={mode === "Guided" ? "selected" : ""} onClick={function () { setMode("Guided"); }} type="button">Guided</button>
                <button className={mode === "Direct" ? "selected" : ""} onClick={function () { setMode("Direct"); }} type="button">Direct</button>
              </div>
            </div>
          )}
          <form className="composer" onSubmit={handleSubmit}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={function (event) { setInput(event.target.value); }}
              onKeyDown={function (event) {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder={"Ask Orbit anything about " + subject.toLowerCase() + "…"}
              rows={1}
              aria-label="Your science question"
            />
            <button className="send-button" type="submit" disabled={loading || !input.trim()} aria-label="Send question">↑</button>
          </form>
          <div className="composer-footer">
            <div><span className="tiny-spark">✦</span> Learning is a process. Take your time.</div>
            <div>ENTER TO SEND <span>·</span> SHIFT + ENTER FOR NEW LINE</div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;