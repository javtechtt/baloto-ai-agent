# Baloto AI Casino Host — Task Board

> Implementation backlog for **Codex `/goal`**. Companion to `ARCHITECTURE.md` (the design contract)
> and `DECISIONS.md` (the rationale). Work top-to-bottom; phases are ordered by dependency.
>
> **Status legend:** `[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked
> **Every task's Definition of Done** also includes Appendix B of `ARCHITECTURE.md`
> (lint + build green, no leaked secret, no banned words, click-path parity).
>
> **Banned user-facing words (never in UI copy):** demo · mock · prototype · simulation · test mode.

---

## Phase 0 — Foundations  (AC: 18)

- [ ] **T0.1 — Record + install deps.** Per `DECISIONS.md` ADR-004/005/015: install `zustand`,
  `framer-motion`, and a Lottie renderer (e.g. `lottie-react`). (Only these three; nothing else.)
- [ ] **T0.2 — `.env.example`.** Document every var from `ARCHITECTURE.md` Appendix A with empty /
  placeholder values. **No real key.** (`OPENAI_API_KEY` is already provisioned locally in
  `.env.local`, which is git-ignored — confirmed; `.env.example` carries placeholders only.)
  Never use a `NEXT_PUBLIC_` prefix for any OpenAI secret.
- [ ] **T0.3 — `lib/config/env.ts`.** `import 'server-only'`; typed accessors for `OPENAI_API_KEY`,
  `OPENAI_REALTIME_MODEL`. Must throw if read on client.
- [ ] **T0.4 — `lib/config/presentation.ts`.** Shared, non-secret flags
  (`PRESENTATION_MODE`, `REAL_PAYMENTS_ENABLED`, `REAL_TICKET_SUBMISSION_ENABLED`,
  `BALOTO_API_CONNECTED`) with safe defaults; helper `assertPresentationSafe()` that throws if a
  "real" flag is on without a real implementation.
- [ ] **T0.5 — `types/index.ts`.** Cross-domain types: `GameId`, `ColorId`, rule types,
  `GameSelection`, `ValidationResult`, `TicketEntry`, `TicketOrder`, hostess + checkout enums
  (per `ARCHITECTURE.md` §4, §6, §7).
- [ ] **T0.6 — Zustand store skeleton.** `lib/store/useExperienceStore.ts` composing slices:
  `gameSlice`, `entrySlice`, `hostessSlice`, `checkoutSlice`, `audioSlice`. Actions stubbed,
  typed, no logic yet.
- [ ] **T0.7 — `components/system/Providers.tsx`.** `'use client'`; mounts motion config +
  reduced-motion detection; placeholder for audio mount.
- [ ] **T0.8 — Utils.** `utils/cn.ts`, `utils/id.ts`, `utils/random.ts`, `utils/currency.ts`
  (`formatCOP()` via `Intl.NumberFormat('es-CO', { currency: 'COP' })`).
- [ ] **T0.9 — Presentation data.** `src/data/pricing.ts` (per-game prices + Revancha increment, COP)
  and `src/data/jackpots.ts` (jackpot figures per game, COP). Values live here only — **never** in
  components (ADR-016).
- [ ] **T0.10 — Tailwind v4 theme tokens** in `globals.css` (dark cinematic palette, glow/glass
  tokens, font vars). *(globals.css edit allowed once Phase 0 starts; do not touch `page.tsx`/
  `layout.tsx` until Phase 1.)*

**Phase 0 DoD:** store + types compile; flags & env helpers in place; deps recorded & installed.

---

## Phase 1 — Cinematic lobby shell  (AC: 1, 2, 3, 4, 26)

- [ ] **T1.1 — Replace `app/layout.tsx`.** Cinematic metadata (no "Create Next App"), fonts, wrap
  children in `<Providers>`, base background. Server Component.
- [ ] **T1.2 — Replace `app/page.tsx`.** Server shell rendering `<ExperienceRoot/>` only.
- [ ] **T1.3 — `ExperienceRoot`.** Single `'use client'` boundary; subscribes to store; stage router
  (`lobby | game | entry | checkout`); persistently mounts hostess slot, audio slot, responsible-
  gaming notice.
- [ ] **T1.4 — `Stage`.** Framer Motion `AnimatePresence` cross-fade between stages; reduced-motion aware.
- [ ] **T1.5 — `AmbientBackground` + `ParticleField`.** Layered gradients / light beams; particle
  count scales with device + `prefers-reduced-motion`; GPU transforms only.
- [ ] **T1.6 — `JackpotDisplay`.** Animated rolling figures read from `src/data/jackpots.ts`,
  formatted with `formatCOP()` (illustrative; no hardcoded values in the component).
- [ ] **T1.7 — `GameGrid` + `GameCard`.** One card per game (Baloto, MiLoto, ColorLOTO); premium
  hover/glow; selecting routes to game stage + sets active game in store.
- [ ] **T1.8 — `ui/` primitives** needed so far: `Button`, `Panel`, `GlowCard`.

**Phase 1 DoD:** `/` renders a premium, cinematic lobby; selecting a game transitions to a (stub)
game stage; no starter content remains.

---

## Phase 2 — Games, rules, validation, quick-pick  (AC: 8, 9, 10, 27)

- [ ] **T2.1 — `lib/games/gameConfig.ts`.** Single source of all rules (Baloto 5×[1–43] +
  Superbalota [1–16] + Revancha add-on; MiLoto 5×[1–39]; ColorLOTO 6 pairs, 6 colors, 1–7,
  repeat colors/numbers OK, no repeat pair) per `BALOTO_SOURCE_DATA.md`.
- [ ] **T2.2 — `lib/games/validation.ts`.** Pure `validateSelection(gameId, selection)` →
  `ValidationResult` (complete/valid/errors/remaining). Unit-reason all rules incl. Revancha
  gate (needs complete Baloto).
- [ ] **T2.3 — `lib/games/quickPick.ts`.** Rule-aware random fill; always returns a `complete`+`valid`
  selection for each game (verify via `validation`).
- [ ] **T2.4 — `lib/games/pricing.ts`.** Price per entry + order total + Revancha increment,
  computed from values in `src/data/pricing.ts`; all amounts rendered via `formatCOP()` (ADR-016).
- [ ] **T2.5 — `gameSlice` actions.** `setActiveGame`, `setPick`/`togglePick`, `setSuperbalota`,
  `toggleRevancha`, `setColorPair`, `quickPick`, `clearSelection`, derived `validation`. All mutations
  route through `validation`.
- [ ] **T2.6 — `NumberGrid`** (generic, rule-driven) + **`SuperBalotaPicker`** + **`RevanchaToggle`**.
- [ ] **T2.7 — `ColorPairPicker`** (6 slots, color+number, enforces unique pair).
- [ ] **T2.8 — `BalotoPicker`, `MiLotoPicker`, `ColorLotoPicker`** composing the above.
- [ ] **T2.9 — `RulesPanel`** (human-readable rules from `gameConfig`) + **`QuickPickButton`**.
- [ ] **T2.10 — `EntrySummary`** (selected lines + live price + remaining hints) + `entrySlice`
  `addEntry`/`removeEntry`.

**Phase 2 DoD:** all four selectable game experiences (Baloto, Revancha, MiLoto, ColorLOTO) work by
click; rules validate correctly; quick-pick always valid; entries can be added/removed.

---

## Phase 3 — AI hostess (visual)  (AC: 5, 6, 23, 30)

- [ ] **T3.1 — `hostessSlice`.** `HostessVisualState` + `VoiceConnectionState` + transition actions
  (`greet`, `listen`, `think`, `speak`, `celebrate`, `caution`, `toIdle`).
- [ ] **T3.2 — `HostessStage` + `Hostess`.** Avatar rendered purely from `HostessVisualState` by
  swapping **Lottie** assets in `public/hostess/` (`hostess-idle.json`, `hostess-listening.json`,
  `hostess-speaking.json`, `hostess-celebrating.json`, `hostess-caution.json`; map
  `greeting`→speaking-entrance, `thinking`→listening-dimmed per ARCH §6.2). If Lottie assets are
  unavailable, use the Framer Motion/CSS fallback (breathing, glow, blink, waveform, expression)
  keyed to the same roles (ADR-015).
- [ ] **T3.3 — `HostessCaption`.** Transcript/subtitle surface (also a11y).
- [ ] **T3.4 — Wire store events → hostess.** Quick-pick → brief `thinking`; add-entry → subtle
  acknowledgement; checkout confirmed → `celebrating`; responsible-gaming heuristic → `cautioning`.
- [ ] **T3.5 — Reduced-motion variants** for every hostess transition.

**Phase 3 DoD:** hostess visibly "alive" and integrated; all required states demonstrable from
click-driven events; no voice yet.

---

## Phase 4 — Voice agent (OpenAI Realtime)  (AC: 7, 18, 28, 29)

- [ ] **T4.1 — `app/api/realtime/session/route.ts`.** `POST`; same-origin check; reads
  `OPENAI_API_KEY` via `env.ts`; mints ephemeral client secret for model **`gpt-realtime-2`**
  (via `OPENAI_REALTIME_MODEL`) with persona + tools + voice config; returns
  `{ value, expiresAt, model }` only. Missing key → `503 { error: 'voice_unavailable' }`.
  **Verify exact OpenAI endpoint/body against live API reference.**
- [ ] **T4.2 — `lib/voice/instructions.ts`.** Hostess persona: elegant, warm, premium, confident,
  lightly playful — never pushy, never guarantees winnings, responsible-gaming posture, **never** uses
  banned words. **Language policy:**
  start in English; if the user speaks another language (especially Spanish), respond and continue in
  that language until the user switches (ADR-017). No UI translation — voice channel only.
- [ ] **T4.3 — `lib/voice/tools.ts`.** Tool JSON schemas: `select_game`, `show_rules`, `pick_numbers`,
  `set_color_pairs`, `quick_pick`, `toggle_revancha`, `add_entry`, `review_entry`, `open_checkout`,
  `start_over` (args per `ARCHITECTURE.md` §5.5).
- [ ] **T4.4 — `lib/voice/toolHandlers.ts`.** Map each tool → store action; **re-validate** every
  pick via `validation`; invalid → no-op + return a correction message for the model to speak.
- [ ] **T4.5 — `lib/voice/realtimeClient.ts`.** WebRTC lifecycle (token fetch → RTCPeerConnection →
  mic track → remote audio sink → data channel → SDP handshake → session config). `connect`/
  `disconnect`. Mic + AudioContext only after user gesture.
- [ ] **T4.6 — `lib/voice/events.ts`.** Map realtime events → `HostessVisualState` + captions
  (listening/thinking/speaking/idle) and dispatch tool calls to handlers.
- [ ] **T4.7 — `VoiceControl`.** Mic toggle + connection indicator + permission prompt; graceful
  states for `connecting/live/reconnecting/error`; on `503` disable voice **without** any
  demo/unavailable-sounding-broken copy (subtle, premium "voice resting" treatment).

**Phase 4 DoD:** voice drives core flows (show game, explain rules, quick-pick, review, open
checkout, start over); key never leaves server; everything still works with voice off.

---

## Phase 5 — Entry review & checkout orchestration  (AC: 11, 12, 13, 14, 15)

- [ ] **T5.1 — `EntryReview`.** Full pre-checkout review of all entries + total.
- [ ] **T5.2 — `lib/checkout/adapters/types.ts`.** `PaymentAdapter`, `TicketAdapter`, `PaymentMethod`,
  `PaymentResult`.
- [ ] **T5.3 — `presentationPaymentAdapter.ts`.** Timed authorize→secure→issue stages; **no** real
  processing; **never** receives/stores card data.
- [ ] **T5.4 — `presentationTicketAdapter.ts`.** Generates reference; **no** real submission.
- [ ] **T5.5 — `lib/checkout/reference.ts`.** `BLT-XXXX-XXXX` generator.
- [ ] **T5.6 — `lib/checkout/orchestrator.ts`.** State machine `review→method→verifying→
  confirmed|failed`; selects adapters via presentation flags; `assertPresentationSafe()`.
- [ ] **T5.7 — `checkoutSlice`.** Stage, current method, reference, order status.
- [ ] **T5.8 — `CheckoutFlow` + stage components.** `CheckoutReview`, `PaymentMethodSelect`
  (**method tiles, no card-number capture**), `VerificationStage` (animated sub-steps + sound hooks),
  `ConfirmationTicket` (ticket-style reference).
- [ ] **T5.9 — Celebration hook.** On `confirmed`, set hostess `celebrating`.

**Phase 5 DoD:** checkout *feels* complete with review→verification→confirmation; ticket reference +
celebration shown; structurally impossible to do real payment/submission; no card data captured.

---

## Phase 6 — Audio  (AC: 20)

- [ ] **T6.1 — `lib/audio/audioEngine.ts`.** Web Audio graph (master gain, mute); AudioContext
  initialized on first user gesture (autoplay-safe).
- [ ] **T6.2 — `lib/audio/sounds.ts`.** Registry: hover, jackpot, transition, celebration, checkout
  steps. Place assets under `public/audio/`.
- [ ] **T6.3 — `SoundController` + `audioSlice`.** Sound on/off + volume; persisted preference;
  mounted by `ExperienceRoot`.
- [ ] **T6.4 — Wire cues.** GameCard hover, stage transitions, jackpot, verification steps,
  confirmation celebration.

**Phase 6 DoD:** premium, subtle sound design; sound controls work; respects mute; no autoplay errors.

---

## Phase 7 — Responsive, motion, accessibility, responsible gaming  (AC: 19, 21; + §8.4)

- [ ] **T7.1 — Mobile layouts** for lobby, pickers, hostess, checkout (verify real breakpoints).
- [ ] **T7.2 — `prefers-reduced-motion`** honored across all motion (particles, stage, hostess,
  checkout).
- [ ] **T7.3 — Keyboard + focus** for all interactive controls; visible focus; captions for voice.
- [ ] **T7.4 — `ResponsibleGamingNotice`.** Subtle, always-available 18+/play-responsibly notice;
  mounted by `ExperienceRoot`.

**Phase 7 DoD:** works well on mobile; reduced-motion fully supported; navigable by keyboard;
responsible-gaming notice present.

---

## Phase 8 — Polish & QA  (AC: 16, 17, 22, 24, 25)

- [ ] **T8.1 — Content-lint guard.** Script/CI check: fail build if any banned word appears in
  user-facing copy under `src/components/**` + string constants. Record approach in `DECISIONS.md`.
- [ ] **T8.2 — Secret-leak check.** Verify no `OPENAI_API_KEY`/secret string in `.next` client
  output, **and** that no `NEXT_PUBLIC_OPENAI*` (or any OpenAI secret under a `NEXT_PUBLIC_` prefix)
  exists in source or bundle. The key must only ever appear server-side via `env.ts`.
- [ ] **T8.3 — Performance pass.** Particle/animation tuning on mobile; lazy-mount non-critical FX.
- [ ] **T8.4 — `opengraph-image.tsx`** (cinematic) + final metadata.
- [ ] **T8.5 — Full acceptance sweep.** Walk every item in `ACCEPTANCE_CRITERIA.md` (1–30); log
  results in `TEST_REPORT.md`; note reviewer items in `REVIEW_NOTES.md`.
- [ ] **T8.6 — Final `npm run lint` + `npm run build`** clean.

**Phase 8 DoD:** all 25 acceptance criteria satisfied; experience reads as a production-ready,
premium AI casino platform.

---

## Cross-cutting guardrails (apply to every task)
- Voice and click mutate state through the **same validated store actions** — never duplicate logic.
- No rule numbers hard-coded in components — always read `gameConfig`.
- No price/jackpot values hard-coded in components — always read `src/data/{pricing,jackpots}.ts`;
  render money via `formatCOP()`.
- `OPENAI_API_KEY` only in the Route Handler / `env.ts` (`server-only`); never `NEXT_PUBLIC_`.
  Realtime model is `gpt-realtime-2`.
- No real payment/ticket/card handling; presentation adapters only; flags fail-safe.
- No banned user-facing words, anywhere.
- UI is English (V1); only the **voice agent** adapts language dynamically — no site-wide translation.
- Consult `node_modules/next/dist/docs/` for any Next.js API — training data is stale.

## Progress logging
After each phase, append a dated entry to `PROGRESS_LOG.md` (phase, tasks done, AC covered, notes/
follow-ups) and update statuses above.
