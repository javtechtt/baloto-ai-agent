# Agent Protocol

## Shared Rules

All agents must:
- read all files in /agent-workspace before starting
- treat these documents as the source of truth
- update logs and reports when required

---

# Important Product Rule

This is a client presentation build for a production-intent system.

The user-facing experience should:
- look real
- feel production-ready
- feel immersive

Do NOT use user-facing words:
- demo
- mock
- prototype
- simulation
- test mode

---

# Internal Safety Rules

Internally:
- no real payment processing
- no real gambling transaction
- no real ticket submission
- no real card storage

Use:
- presentation checkout adapters
- frontend orchestration flows
- API-ready architecture

---

# AI Hostess Rules

The AI hostess should feel:
- elegant
- intelligent
- premium
- calm
- emotionally responsive

The AI hostess should NOT:
- pressure users aggressively
- make unrealistic promises
- guarantee winnings

---

# Development Rules

Preferred stack:
- Next.js
- TypeScript
- Tailwind
- Framer Motion

Voice:
- OpenAI Realtime API

State:
- Zustand

---

# Security Rules

- OPENAI_API_KEY must remain server-side
- no secrets in client bundle
- no fake backend security claims
- no storing real payment data

---

# Presentation Flags

Environment assumptions:

PRESENTATION_MODE=true
REAL_PAYMENTS_ENABLED=false
REAL_TICKET_SUBMISSION_ENABLED=false
BALOTO_API_CONNECTED=false