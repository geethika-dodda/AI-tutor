# AI Tutor Project Plan

## Project Overview

Our goal is to build a **personalised AI tutor** that uses local AI (Ollama + Qwen 3.5 4B) to help students learn any subject. The tutor will work like a human teacher: adapting explanations, spotting mistakes, and tracking progress.

---

## 🎯 Vision

Imagine an AI tutor that:
- Knows your class and subjects (Grade 8 Math, Physics, etc.)
- Follows your syllabus exactly
- Explains things in simple language if you're struggling
- Gives hints before showing answers
- Tells you which topics you need to practice more

---

## Architecture Overview

### Three Main Parts:

1. **AI Tutor (Brain)**  
   - Runs locally using Ollama with Qwen 3.5 4B model
   - Handles questions, explanations, and hints
   - Can be fine-tuned for teaching style later

2. **Database (Memory)**  
   - Stores student profiles and progress
   - Tracks what's been taught and learned
   - Manages syllabus structure

3. **Syllabus Manager (Map)**  
   - Organises topics by subject and grade
   - Shows relationships between topics
   - Helps create study plans

---

## Development Stages

### Phase 1: Foundation (Current Phase) ⭐

**What we're building now:**
- Database design for students, syllabus, and progress
- Syllabus management tools
- Basic tutoring examples for fine-tuning
- API to connect AI with database

**Not starting yet:**
- Fine-tuning the model
- Frontend interface
- Advanced features (revision planner, study schedules)

**Why this order?**
We need a solid foundation first. Try to build everything at once and you'll hit problems later. Foundation first = easier fixes later.

---

### Phase 2: Personalised Tutoring

**New features:**
- Student profile management (class, subjects, goals)
- Adaptive explanations based on level
- Misconception detection (intellectually honest, not sycophantic)
- Graduated hint system (productive struggle + scaffolding)
- Practice question generation (active recall focus)

**Core Educational Principles:** ⭐

| Principle | How it works | Why it matters |
|-----------|--------------|-----------------|
| Cognitive Offloading Reduction | AI asks students to attempt steps, not giving complete answers immediately | Builds independence and deep understanding |
| Avoid Sycophancy | Gently correct wrong answers instead of agree-ing to be nice | Honesty builds trust; helps identify real gaps |
| Socratic Questioning | Guide with follow-up questions, don't just state answers | Students discover concepts themselves |
| Scaffolding | Progression: Independent → Hint → Partial Example → Full Help | Supports gradual learning without overwhelm |
| Productive Struggle | Allow thinking time; reduce help only when stuck | Builds persistence and problem-solving skills |

**How it works:**
- AI reads student's profile + frustration level before answering
- Notices wrong reasoning (gently corrects, doesn't agree)
- Uses Socratic questioning to guide discovery
- Applies graduated scaffolding (hints → partial examples)
- Only gives full answer when student is genuinely stuck

---

### Phase 3: Advanced Features

**Later additions:**
- Revision planner (suggests topics to review)
- Personalised study schedules
- Long-term progress charts
- Peer comparison (optional, privacy-friendly)

---

### Phase 3: Advanced Features

**Later additions:**
- Revision planner (suggests topics to review)
- Personalised study schedules
- Long-term progress charts
- Peer comparison (optional, privacy-friendly)

---

## What Gets Fine-Tuned vs. Code Logic

### Needs Fine-Tuning 🎯
(Train the AI on examples for better natural teaching style)

| Feature | Why it needs fine-tuning |
|---------|--------------------------|
| Teaching tone & style | Human-like conversational teaching |
| Example generation | Creating relatable, grade-appropriate examples |
| Hints that guide (don't give away answers) | Understanding "aha!" moments |
| Misconception spotting | Recognising patterns like "the sun goes around earth" |
| Question difficulty adjustment | Knowing when a question is too hard or easy |

### Best Left to Code Logic 💻
(Build with apps, databases, and APIs instead)

| Feature | Why code is better |
|---------|-------------------|
| Student profile storage | Simple database fields (JSON works) |
| Syllabus structure | Tree data structures are straightforward |
| Progress tracking | Calculations and comparisons in Python |
| Study schedule generation | Rules-based scheduling (timetable libraries) |
| Privacy controls | Database permissions and access rules |

---

## Why This Approach?

**Local-first:** Everything stays on your machine. No data leaves your computer. Perfect for sensitive student information.

**Start simple:** We build one feature at a time. Hard to fix when building little by little, not everything together.

**AI + Tools:** AI does the creative teaching part (explanations, examples). Code handles the organisation (profiles, progress tracking). Best of both worlds!

---

## Tech Stack Summary

| Part | Technology | Why |
|------|-----------|-----|
| AI Brain | Ollama + Qwen 3.5 4B | Free, local, fast enough on most PCs |
| Database | SQLite (built-in Python) | Simple, no server needed, works offline |
| Data Format | JSON/JSONL | Human-readable, easy to edit |
| Code | Python | Great for AI + database work |

---

## Next Steps After This Phase

Once we have:
1. Working local tutor that can teach simple concepts
2. Database storing progress and profiles
3. Syllabus management working end-to-end

Then we move to Phase 2 with personalised tutoring features.
