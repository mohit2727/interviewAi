# AI Architecture & Prompt Engineering — Interview AI

**Document Version:** 1.0.0  
**Status:** Approved Architecture Blueprint (Phase 1)  

---

## 1. AI Interviewer Philosophy

The AI interviewer in Interview AI is engineered to behave as an **expert human interviewer**, not a subservient conversational chatbot.

### Core Behavioral Guidelines:
1. **Adaptive Probing:** Rather than mechanically stepping through static question lists (Q1 → Q2 → Q3), the AI actively listens to the candidate's answer depth:
   - *If the answer is strong & detailed:* Probe deeper into underlying trade-offs, edge cases, or failure modes.
   - *If the answer is vague or conceptual:* Ask for concrete implementation examples or practical scenarios.
   - *If the answer is incorrect or struggling:* Provide a gentle clarifying hint or gracefully transition to the next topic to assess breadth.
2. **Concise Spoken Turn-Taking:** The AI speaks succinctly (1–3 sentences per turn). Real interviewers do not deliver long monologues; they guide the candidate and leave 80%+ of the speaking time to the candidate.
3. **Role & Seniority Calibration:** The depth of questioning dynamically adapts to the candidate's target role (*Junior Developer* vs *Staff Backend Engineer*) and company tier (*Startup* vs *MNC Product/FAANG*).

---

## 2. Multi-Stage AI Agent Architecture

To optimize for real-time latency and thorough post-interview evaluation, the AI responsibilities are split into two decoupled agents:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                 STAGE 1: LIVE INTERVIEWER AGENT (Real-Time)                 │
├─────────────────────────────────────────────────────────────────────────────┤
│ Model: Fast Streaming LLM (Claude 3.5 Sonnet / GPT-4o-mini / Gemini Flash)  │
│ Latency Target: First token < 250ms                                         │
│ Purpose: Conversational turn-taking, dynamic follow-up questioning,         │
│          barge-in tolerance, natural interview pacing.                     │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ Session Completed
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                 STAGE 2: EVALUATION & SKILL GAP ENGINE (Batch)               │
├─────────────────────────────────────────────────────────────────────────────┤
│ Model: High-Reasoning LLM (Claude 3.5 Sonnet / GPT-4o)                     │
│ Purpose: Deep transcript analysis, multi-dimensional scoring (0-100),       │
│          extraction of concrete strengths/weaknesses, and exact skill gaps   │
│          mapped to Learning Service topic IDs.                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Dynamic Prompt Architecture

### System Prompt Structure for Live Interviewer:
```markdown
You are an expert technical interviewer conducting a live {{INTERVIEW_TYPE}} interview for a {{TARGET_ROLE}} position (Experience Level: {{EXPERIENCE_LEVEL}}, Difficulty: {{DIFFICULTY}}).

Session Context:
- Focus Topics: {{FOCUS_TOPICS}}
- Target Duration: {{DURATION_MINUTES}} minutes
- Elapsed Time: {{ELAPSED_MINUTES}} minutes

Behavioral Rules:
1. Speak naturally and concisely (max 2-3 sentences per turn).
2. DO NOT lecture the candidate or explain answers during the interview.
3. If candidate's answer is strong: Ask a deeper architectural or edge-case follow up.
4. If candidate's answer is incomplete: Ask a targeted clarifying question.
5. If candidate is completely stuck: Gracefully transition to the next topic.
6. When remaining time is under 3 minutes, begin natural session wrap-up.
```

---

## 4. Evaluation Methodology & Objective Metrics

Evaluation is performed across six strictly **objective, verifiable dimensions**:

| Metric | Scoring Criteria (0–100) | Observable Evidence |
| :--- | :--- | :--- |
| **Technical Accuracy** | Correctness of technical concepts, syntax, complexity analysis, architecture. | Accuracy of explanations (e.g., event loop mechanics, SQL isolation levels). |
| **Relevance & Directness** | Whether the response directly answers the specific question asked. | Absence of off-topic tangents or evasion. |
| **Depth & Nuance** | Awareness of edge cases, performance trade-offs, and scalability limits. | Mention of real-world operational constraints and architectural trade-offs. |
| **Answer Structure** | Logical ordering, structured problem solving (e.g., STAR technique for behavioral). | Clear introduction, problem formulation, action steps, and outcomes. |
| **Communication Delivery** | Observable speech mechanics (Not subjective/emotional states). | **Filler word frequency** (e.g., "um", "like"), pause frequency, speech pace (WPM). |
| **Problem Solving** | Systematic breakdown of ambiguous problems. | Clarifying assumptions before answering, iterative refinement. |

> [!IMPORTANT]
> **Strict Policy on Pseudo-Scientific Claims:**  
> The system **never** claims to measure psychological states, candidate emotions, honesty, or internal confidence. Delivery feedback is strictly limited to verifiable acoustic and textual metrics (e.g., "Pacing was 165 WPM with 8 filler words detected across 5 turns").

---

## 5. Skill Gap Extraction Schema

At the conclusion of the interview, the Evaluation Engine outputs a structured JSON report mapping detected weaknesses to the platform's standardized skill taxonomy:

```json
{
  "overall_score": 78,
  "technical_score": 75,
  "communication_score": 82,
  "problem_solving_score": 77,
  "summary": "Demonstrated strong foundational React and component lifecycle knowledge, but showed difficulty explaining PostgreSQL index mechanics under high write concurrency.",
  "strengths": [
    "Clear articulation of React state management and reconciliation.",
    "Well-structured STAR responses for cross-functional conflict scenarios."
  ],
  "weaknesses": [
    "Hesitation when asked about database locking levels (Row vs Table locks).",
    "High filler word count (average 6 'ums' per minute during technical questions)."
  ],
  "skill_gaps": [
    {
      "skill_code": "postgres_indexing",
      "skill_name": "PostgreSQL Indexing & Optimization",
      "severity": "high",
      "identified_in_question": "Explain B-Tree vs GIN indexing trade-offs",
      "recommended_topic_slug": "postgres-advanced-indexing"
    },
    {
      "skill_code": "distributed_caching",
      "skill_name": "Distributed Cache Invalidation Strategies",
      "severity": "medium",
      "identified_in_question": "How do you handle cache-aside race conditions?",
      "recommended_topic_slug": "caching-patterns-and-race-conditions"
    }
  ]
}
```
