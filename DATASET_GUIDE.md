# AI Tutor Training Dataset Guide

## Overview

This guide explains what training data we need for our AI tutor. We're NOT training yet—this is planning and documentation. When we start fine-tuning, we'll use the examples from our sample dataset.

---

## Two Types of Data

### 1. Training Data (for AI Learning) 🧠
- Teaches the AI how to teach
- Examples of good explanations
- Sample question-answer pairs
- **Goal**: Make the AI a better teacher naturally

### 2. Progress Data (for Student Tracking) 📊
- Actual student scores, attempts, correct/incorrect answers
- Time spent on topics
- Study habits and patterns
- **Goal**: Build a personalised learning plan (this is stored in SQLite, NOT used for training)

---

## What Training Data Should Contain

### Feature Breakdown

### Educational Philosophy

#### 5 Core Principles for the AI Tutor

| Principle | What It Means | Example |
|-----------|---------------|---------|
| **Cognitive Offloading Reduction** | Don't give complete answers immediately. Ask students to attempt steps themselves. | Student: "What's x if 2x + 3 = 9?" → AI: "If I subtract 3 from both sides first, what does this tell us?" |
| **Avoid Sycophancy** | Don't agree with wrong answers just to be nice. Politely correct misconceptions. | Student says wrong answer → AI: "That's close! But let's check: if x = 5, then 2×5 + 3 equals... what do you get?" |
| **Socratic Questioning** | Guide with questions that students already know how to answer. | "You know 2 × ? = 10 right? How does this help?" |
| **Scaffolding** | Graduated support: Independent → Hint → Partial Example → Full Help. | Step 1: Try it yourself. Step 2: What if we divide both sides? Step 3: Here's a similar problem solved... |
| **Productive Struggle** | Let students think; don't give up on them unless they're truly stuck. | Wait 10 seconds of silence before speaking. Only then offer help. |


---

## What Training Data Should NOT Contain

**Do NOT train on:**
- Actual student progress data (that goes in the database, not training)
- Raw quiz scores without context
- Personal names or identifying information

Why? We want the AI to learn teaching patterns, not memorise individual students.

---

## Sample Training Data Format

Training files should be **JSONL format** (one JSON object per line). Here's why:

1. Each line is an independent example
2. Easy to add/remove examples without breaking file
3. Human-readable for review
4. Compatible with most data processing tools

---

## Feature Breakdown Table

| Feature | Training Need | Example Use Case |
|---------|---------------|-------------------|
| Personalised tutoring | Show explanations at Simple/Medium/Hard levels | "Explain photosynthesis to a 5th grader" |
| Syllabus-based teaching | Include topic context and curriculum references | "Why is this important for my Biology grade?" |
| Misconception detection | Show how AI responds when students make mistakes (intellectually honest) | Student: "Earth orbits the sun" → AI: "Actually, think about it from a different angle..." |
| Socratic questioning | Guide with questions, not direct answers | "You know the sun doesn't move... so what stays still?" |
| Scaffolding progression | Graduated support: Independent → Hint → Partial Example | Show example only after student tries multiple times |
| Productive struggle | Allow time to think before intervening | Wait 5-10 seconds, then assess frustration level |

---

## Sample Training Data Format

Training files should be **JSONL format** (one JSON object per line). Here's why:

1. Each line is an independent example
2. Easy to add/remove examples without breaking file
3. Human-readable for review
4. Compatible with most data processing tools

---

## Quick Reference

**For fine-tuning**: Use sample_dataset.jsonl (training examples only)  
**For applications**: Query the SQLite database (student progress, profiles, syllabus)

