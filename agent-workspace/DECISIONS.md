# Baloto AI Casino Host — Architecture Decisions

> ADR-style log of binding decisions. Each entry: **Context → Decision → Consequences**.
> Status: `Accepted` unless noted. Supersede rather than edit history.
> Companion to `ARCHITECTURE.md` and `TASK_BOARD.md`.

---

## ADR-001 — App Router + single cinematic page  · Accepted
**Context.** This is a single immersive experience, not a multi-page site. Next.js 16 ships App
Router as the primary model (bundled docs confirm Route Handlers + Server-default).
**Decision.** One route `/` (Server Component shell) renders a single `'use client'`
`ExperienceRoot`. Stages (lobby/game/entry/checkout) are *in-app states*, not separate URLs.
**Consequences.** Seamless cinematic transitions; minimal server surface; SEO/deeplinking to stages
is out of scope for V1 (acceptable). All interactivity lives under one client boundary.

---

## ADR-002 — Secrets stay server-side; voice uses ephemeral tokens  · Accepted
**Context.** `OPENAI_API_KEY` must never reach the client (AC#18, AGENT_PROTOCOL security rules).
Next.js only exposes `NEXT_PUBLIC_*` vars to the browser. OpenAI Realtime supports browser WebRTC
authenticated by short-lived ephemeral client secrets minted server-side.
**Decision.** A single `POST /api/realtime/session` Route Handler reads the standard key
(`server-only`) and mints an **ephemeral** token; the browser opens WebRTC directly to OpenAI with
that ephemeral token. The standard key never leaves the server.
**Consequences.** Lowest-latency audio (no proxy), secret fully protected. Exact OpenAI endpoint/
body/event names must be bound to the live API at implementation time (isolated in
`realtimeClient`/`tools`/`events` to contain churn — see R2).

---

## ADR-003 — Voice is an input device over a shared store, never a parallel path  · Accepted
**Context.** Voice and click must produce identical, valid results; the model must not bypass rules
or safety.
**Decision.** Both click UI and voice tool calls mutate state **only** through the same validated
store actions. The voice tool layer (`toolHandlers.ts`) re-validates every pick via
`validateSelection` before mutating; invalid → no-op + spoken correction.
**Consequences.** No duplicated logic; the model cannot create invalid entries or skip stage gates.
Voice can be toggled off with zero loss of capability (graceful degradation, AC#7/#18).

---

## ADR-004 — Zustand for runtime state  · Accepted
**Context.** Highly interactive client app with cross-cutting state (game selection, entries,
hostess, checkout, audio) shared by UI + voice. React context is awkward for this churn; PRODUCT_
DEFINITION names Zustand.
**Decision.** A single Zustand store composed of domain slices (`game`, `entry`, `hostess`,
`checkout`, `audio`) as the single runtime source of truth.
**Consequences.** Simple subscriptions, easy voice/click parity, minimal boilerplate. Adds one
dependency (`zustand`). Store actions are the validation/safety chokepoint.

---

## ADR-005 — Framer Motion for cinematic motion  · Accepted
**Context.** Brief demands cinematic, premium, layered motion with reduced-motion support; named in
PROJECT_BRIEF/PRODUCT_DEFINITION.
**Decision.** Use Framer Motion for stage transitions, hostess states, and entrance choreography;
pair with `prefers-reduced-motion` for accessible fallbacks.
**Consequences.** One dependency (`framer-motion`); rich orchestration with `AnimatePresence`.
Must budget particle/animation cost on mobile (R8) — GPU transforms, device-scaled counts.

---

## ADR-006 — Game rules in one config; validation is pure & central  · Accepted
**Context.** Four game experiences (Baloto, Revancha add-on, MiLoto, ColorLOTO) with distinct rules
(BALOTO_SOURCE_DATA). Rules are referenced by UI, quick-pick, and voice tools.
**Decision.** All rules live in `lib/games/gameConfig.ts`; `validateSelection` is a pure function and
the single gate to committing an entry. No rule numbers hard-coded in components.
**Consequences.** One place to change rules; consistent behavior across click/voice/quick-pick;
easy to reason about correctness (AC#9, #10).

---

## ADR-007 — Revancha modeled as a Baloto add-on, not a game  · Accepted
**Context.** Revancha is optional, reuses Baloto's numbers, and must be played *with* Baloto.
**Decision.** Model Revancha as `revancha: boolean` on the Baloto selection, gated on a complete
Baloto selection; priced as an increment. `GameId` excludes `revancha`.
**Consequences.** Matches real semantics; avoids a fake standalone game; AC#8 satisfied via the
Baloto experience surfacing the Revancha toggle.

---

## ADR-008 — Checkout via adapter interfaces with presentation-only implementations  · Accepted
**Context.** Checkout must *feel* real and complete (AC#11–13) while doing **no** real payment or
ticket submission and storing **no** card data (AC#14/#15, AGENT_PROTOCOL).
**Decision.** A checkout orchestrator state machine drives stages through `PaymentAdapter` /
`TicketAdapter` interfaces. V1 ships only presentation adapters (timed visual stages, generated
reference, zero real I/O). Presentation flags select adapters and `assertPresentationSafe()` refuses
to run a "real" path that doesn't exist (fail-safe).
**Consequences.** User-facing realism + structural safety; "API-ready" seam for a future real
integration without touching UI. Internal-only naming uses "presentation"; never surfaced to users.

---

## ADR-009 — Payment method tiles, no card-number capture  · Accepted
**Context.** A realistic checkout normally collects card data; we must never handle real PAN/CVV/PII.
**Decision.** `PaymentMethodSelect` uses **method tiles** (e.g. saved card, PSE, Nequi, wallet) and
captures no real card number/CVV. If any field appears for realism, it is non-functional, not
persisted, not transmitted. Preferred: no card-number field at all.
**Consequences.** Eliminates an entire class of compliance/privacy risk (R7/R11) while preserving a
believable flow.

---

## ADR-010 — Banned-words rule enforced by tooling, not vigilance  · Accepted
**Context.** User-facing copy must never say demo/mock/prototype/simulation/test mode
(AGENT_PROTOCOL). Manual review is unreliable.
**Decision.** Centralize user-facing copy and add a Phase-8 content-lint/CI guard that fails the
build if a banned word appears in user-facing strings.
**Consequences.** Durable guarantee against the most likely product-rule regression (R6). Internal
identifiers (e.g. `presentationPaymentAdapter`) are allowed because they are never rendered.

---

## ADR-011 — Two-axis hostess state model  · Accepted
**Context.** The hostess must appear alive with idle/listening/speaking/celebration/caution states
(AC#5/#6) *and* reflect voice-connection status, which are independent concerns.
**Decision.** Two orthogonal fields: `HostessVisualState` (idle/greeting/listening/thinking/speaking/
celebrating/cautioning) and `VoiceConnectionState` (inactive/connecting/live/reconnecting/error).
Visual state is event-derived so it animates even for click-only users.
**Consequences.** Clean rendering, no conflation of "what she's doing" with "is voice connected";
celebration/caution reachable without voice.

---

## ADR-012 — Build visual hostess (Phase 3) before voice (Phase 4)  · Accepted
**Context.** Realtime integration is the highest-uncertainty piece (R2). The avatar + state machine
can be proven independently.
**Decision.** Ship and validate the hostess driven by store events first; attach the realtime layer
afterward purely as another event source.
**Consequences.** De-risks the avatar work from API churn; clear seam where voice plugs in; voice
failure never breaks the hostess.

---

## ADR-013 — Honor the installed Next.js 16 docs over training data  · Accepted
**Context.** `AGENTS.md` warns this Next.js differs from training data; key facts verified from
`node_modules/next/dist/docs/` (Route Handlers uncached for POST, Server-default, `await params`,
`NEXT_PUBLIC_` exposure rule, `@/*` alias).
**Decision.** Every Next.js API use is checked against the bundled docs at implementation time.
**Consequences.** Avoids version-drift bugs (R9). Adds a lookup step per Next.js feature — worth it.

---

## ADR-014 — Realtime model `gpt-realtime-2`  · Accepted  (formalizes OQ-1)
**Context.** ADR-002 fixed the *transport* (WebRTC + server-minted ephemeral session) but left the
model open.
**Decision.** Use **`gpt-realtime-2`** as the hostess realtime model, configured via
`OPENAI_REALTIME_MODEL` (default `gpt-realtime-2`). Session route: `app/api/realtime/session/route.ts`.
**All** voice logic stays under `src/lib/voice/`. `OPENAI_API_KEY` remains server-side only.
**Consequences.** Model is a single env-driven constant — swappable without touching UI. Reaffirms the
trust boundary from ADR-002.

---

## ADR-015 — Hostess uses Lottie (with a motion/CSS fallback)  · Accepted  (formalizes OQ-2)
**Context.** The hostess needs premium, lightweight, state-driven animation across idle, listening,
speaking, celebrating, and caution.
**Decision.** Use **Lottie** for V1 with five assets in `public/hostess/`:
`hostess-idle.json`, `hostess-listening.json`, `hostess-speaking.json`, `hostess-celebrating.json`,
`hostess-caution.json`. The seven logical `HostessVisualState` values map onto these five
(greeting→speaking-entrance, thinking→listening-dimmed; ARCH §6.2). If final Lottie assets are
unavailable, `Hostess.tsx` falls back to a premium **Framer Motion/CSS illusion** (breathing, glow,
blink, waveform, expression states) keyed to the same five roles. Adds a Lottie renderer dependency
(e.g. `lottie-react`).
**Consequences.** Small asset set, expressive state machine, graceful path when assets aren't ready.
The fallback shares the exact state contract, so wiring is identical either way.

---

## ADR-016 — Pricing & jackpot values in `src/data/`, COP-formatted  · Accepted  (formalizes OQ-3)
**Context.** Jackpot/pricing figures are presentation content that must be easy to tune and never
scattered through components; the audience is Colombian.
**Decision.** Store all values in `src/data/pricing.ts` and `src/data/jackpots.ts`. Components and
`lib/games/pricing.ts` read from there; **no hardcoded amounts in components.** All money renders via
`formatCOP()` (`Intl.NumberFormat('es-CO', { currency: 'COP' })`) in `lib/utils/currency.ts`.
**Consequences.** One place to adjust figures; consistent COP presentation; figures are clearly
illustrative (no real-money claims).

---

## ADR-017 — English-first UI; voice agent adapts language dynamically  · Accepted  (formalizes OQ-4)
**Context.** Baloto's audience is largely Spanish-speaking, but full site localization is out of V1
scope; the realtime model can detect and switch languages natively.
**Decision.** The **website UI is English** in V1 (no site-wide translation). The **hostess starts in
English** and, if the user speaks another language (especially **Spanish**), responds and continues in
that language until the user switches again — encoded in `lib/voice/instructions.ts`. Language affects
only the spoken/caption channel; tool calls and store state are language-agnostic. Voice personality:
elegant, warm, premium, confident, lightly playful, never pushy.
**Consequences.** Inclusive voice experience without the cost/scope of full i18n; click flows and
validation behave identically regardless of language. Full UI localization is a future, post-V1 item.

---

## ADR-018 — `OPENAI_API_KEY` provisioned in `.env.local`; voice enabled by default  · Accepted
**Context.** The key is now configured locally in `.env.local` (git-ignored, confirmed via
`git check-ignore`). Earlier docs treated voice as possibly unavailable; that assumption can be
relaxed for the default environment while keeping the graceful-degrade path.
**Decision.** Assume server-side environment access exists. Voice is **enabled by default** through
the secure ephemeral Realtime session route (ADR-002/014). The key is read **only** server-side via
`lib/config/env.ts` (`server-only`) and `app/api/realtime/session/route.ts`. **No OpenAI secret is
ever exposed client-side and none may use a `NEXT_PUBLIC_` prefix** (e.g. `NEXT_PUBLIC_OPENAI_API_KEY`
is forbidden). The `503 voice_unavailable` response remains for environments without the key, but is
now the exception, not the expected state. Phase 8 verifies no secret/`NEXT_PUBLIC_OPENAI*` reaches
the client (T8.2).
**Consequences.** Phase 4 can assume a working key locally; the trust boundary is unchanged and
strengthened with an explicit no-`NEXT_PUBLIC_`-secret rule. `.env.local` must never be committed
(already covered by `.gitignore` `.env*`).

---

> **Status:** all open questions are resolved. ADR-014–018 above are the formal decisions; the
> verbatim resolution notes below are retained as the source record.

# Resolved Open Questions

## OQ-1 — OpenAI Realtime
Use OpenAI Realtime WebRTC with a secure server-side ephemeral client-secret route.

Backend route:
- app/api/realtime/session/route.ts

Keep voice implementation details inside:
- src/lib/voice/

Use:
- gpt-realtime-2

OPENAI_API_KEY must remain server-side only.

## OQ-2 — Hostess Asset Format
Use Lottie for V1.

Expected assets:
- public/hostess/hostess-idle.json
- public/hostess/hostess-listening.json
- public/hostess/hostess-speaking.json
- public/hostess/hostess-celebrating.json
- public/hostess/hostess-caution.json

Fallback:
If final Lottie assets are unavailable, build a premium Framer Motion/CSS hostess illusion with breathing, glow, blink, waveform, and expression states.

## OQ-3 — Jackpot and Pricing Values
Keep all jackpot and pricing values in config files:
- src/data/pricing.ts
- src/data/jackpots.ts

Do not hardcode values inside components.

Use COP as currency.

## OQ-4 — Voice and Language

Website default language:
- English

Agent voice behavior:
- Start in English
- Detect the customer’s spoken language
- Respond in the same language the customer uses
- Continue in that language until the customer switches

Primary expected languages:
- English
- Spanish

Implementation:
- Keep all website UI copy in English for V1
- Configure the Realtime agent instructions to mirror the user’s spoken language
- Do not build full multilingual UI translation in V1

Voice personality:
- elegant
- warm
- premium
- confident
- lightly playful
- never pushy
