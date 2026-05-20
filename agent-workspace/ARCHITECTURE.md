# Baloto AI Casino Host — Architecture

> Source of truth: `PROJECT_BRIEF.md`, `PRODUCT_DEFINITION.md`, `BALOTO_SOURCE_DATA.md`,
> `ACCEPTANCE_CRITERIA.md`, `AGENT_PROTOCOL.md`.
> This document is the implementation contract for Codex `/goal`. It defines *what* to build
> and *how the pieces fit*. It does not contain final UI copy or production tuning values.

---

## 0. Stack & framework reality

This project runs on **Next.js 16.2.6 / React 19.2 / Tailwind CSS v4 / TypeScript 5** (already
installed — do not change versions, do not install packages without a decision recorded in
`DECISIONS.md`). The bundled docs at `node_modules/next/dist/docs/` are authoritative — this is
**not** the Next.js in your training data.

Conventions confirmed from the bundled docs that this architecture depends on:

- **App Router only.** Routes live in `src/app`. API endpoints are **Route Handlers** (`route.ts`),
  not `pages/api`. Route Handlers use the Web `Request`/`Response` API and are **not cached** for
  `POST`.
- **Server Components by default.** A file becomes client-side only when it (or an ancestor) starts
  with `'use client'`. Everything below a `'use client'` boundary ships to the browser.
- **Secrets stay server-side.** Only `NEXT_PUBLIC_*` env vars reach the client; unprefixed vars are
  replaced with an empty string in client bundles. `OPENAI_API_KEY` is **never** prefixed and is
  only ever read inside a Route Handler / server module guarded by `import 'server-only'`.
- **`params` is a Promise** in this version (`await params`) — relevant only if dynamic routes are
  added later.
- Path alias `@/*` → `src/*` is already configured in `tsconfig.json`.

Planned new dependencies (install only during the phase that needs them, after recording in
`DECISIONS.md`): `zustand` (state), `framer-motion` (motion), a **Lottie renderer**
(e.g. `lottie-react`) for the hostess (ADR-015). `server-only` is optional but recommended as a
build-time guard around secret code.

---

## 1. Recommended application architecture

### 1.1 High-level shape

A **single-page cinematic experience** rendered at `/`. The page is a Server Component shell that
mounts one client "experience root." All interactivity, animation, voice, audio, and state live
under that client boundary. There is exactly one server responsibility: minting a short-lived
OpenAI Realtime credential.

```
Browser (client)                              Server (Next.js Route Handler)        OpenAI
─────────────────                              ──────────────────────────────        ──────
Experience Root (Zustand store)
  ├─ Lobby / Games / Entry / Checkout UI
  ├─ Hostess visual state machine
  ├─ Audio engine (Web Audio API)
  └─ Realtime voice client (WebRTC) ──POST /api/realtime/session──▶ mint ephemeral ──▶ /v1/realtime/
                                    ◀──── { ephemeral token } ────                      client_secrets
        └────────────── WebRTC (audio + data channel), authed with EPHEMERAL token ───▶ /v1/realtime
```

Key principle: **the browser never sees `OPENAI_API_KEY`.** It receives only an ephemeral,
short-lived client secret minted server-side, which it uses to open the WebRTC session directly with
OpenAI (lowest latency, no audio proxying through our server).

### 1.2 Layered responsibilities

| Layer | Responsibility | Lives in |
|------|----------------|----------|
| **Presentation (UI)** | Cinematic lobby, pickers, checkout, hostess avatar | `src/components/**` |
| **State** | Single Zustand store, sliced by domain | `src/lib/store/**` |
| **Domain** | Game rules, validation, quick-pick, pricing | `src/lib/games/**` |
| **Voice** | Realtime client, tool schema, tool→action handlers, persona | `src/lib/voice/**` |
| **Checkout** | Orchestrator state machine + presentation adapters | `src/lib/checkout/**` |
| **Audio** | Web Audio engine + sound registry | `src/lib/audio/**` |
| **Config** | Presentation flags, env access | `src/lib/config/**` |
| **Server** | Ephemeral-token Route Handler | `src/app/api/realtime/session/route.ts` |

The **store is the single source of truth** at runtime. Voice tool calls, UI clicks, and the
checkout machine all mutate the store; the hostess and every panel render *from* the store. This
keeps voice and click paths identical — voice is an alternate input device, never a separate code
path.

### 1.3 Data flow rule (non-negotiable)

> Every action — whether triggered by a click or by the hostess's voice — flows through the **same
> validated action functions** in the store. The voice layer is not allowed to mutate UI directly;
> it can only call store actions, which validate against game rules. This guarantees the voice agent
> can never produce an invalid entry or bypass a safety rule.

---

## 2. Folder / file structure

```
src/
  app/
    layout.tsx                     # root layout: fonts, metadata, <Providers>, base bg  [Phase 1 edit]
    page.tsx                       # Server shell → renders <ExperienceRoot/>            [Phase 1 edit]
    globals.css                    # Tailwind v4 theme tokens, base layers              [Phase 0/1 edit]
    api/
      realtime/
        session/route.ts           # POST → mint ephemeral OpenAI Realtime token (server-only key)
    opengraph-image.tsx            # optional cinematic OG image                         [Phase 8]

  components/
    system/
      ExperienceRoot.tsx           # 'use client' top-level orchestrator; stage router
      Providers.tsx                # client providers (motion config, reduced-motion, audio mount)
      Stage.tsx                    # cross-fades lobby ↔ game ↔ entry ↔ checkout
    lobby/
      CasinoLobby.tsx
      AmbientBackground.tsx        # layered gradients, light beams
      ParticleField.tsx            # GPU-friendly particles, count scales w/ device + motion pref
      JackpotDisplay.tsx           # animated rolling jackpot figures (reads src/data/jackpots.ts, COP)
      GameGrid.tsx
      GameCard.tsx                 # one per game, hover glow + sound
    hostess/
      HostessStage.tsx             # avatar container + lighting reactive to state
      Hostess.tsx                  # the avatar; renders by HostessVisualState
      HostessCaption.tsx           # live transcript / subtitles (accessibility + clarity)
      VoiceControl.tsx             # mic toggle, connection indicator, permission prompt
    games/
      GamePanel.tsx                # routes to the active game's picker + rules
      RulesPanel.tsx               # human-readable rules from gameConfig
      NumberGrid.tsx               # generic 1..N number grid (Baloto/MiLoto)
      SuperBalotaPicker.tsx        # 1..16 single pick (Baloto)
      RevanchaToggle.tsx           # Baloto-only companion toggle
      ColorPairPicker.tsx          # 6 color+number pairs (ColorLOTO)
      QuickPickButton.tsx          # rule-aware random fill
      BalotoPicker.tsx
      MiLotoPicker.tsx
      ColorLotoPicker.tsx
    entry/
      EntrySummary.tsx             # compact persistent summary (selected lines + price)
      EntryReview.tsx              # full review screen before checkout
    checkout/
      CheckoutFlow.tsx             # mounts orchestrator, renders current stage
      CheckoutReview.tsx           # stage: review
      PaymentMethodSelect.tsx      # stage: method (method tiles — NO real card capture)
      VerificationStage.tsx        # stage: verifying (animated authorize→secure→issue)
      ConfirmationTicket.tsx       # stage: confirmed (ticket-style reference + celebration)
    audio/
      SoundController.tsx          # mounts audio engine, exposes sound on/off + volume
    ui/
      Button.tsx  Panel.tsx  GlowCard.tsx  Modal.tsx  Toggle.tsx  Icon.tsx
      ResponsibleGamingNotice.tsx  # subtle, always-available 18+ / play-responsibly notice

  lib/
    config/
      env.ts                       # 'server-only'; typed access to OPENAI_API_KEY etc.
      presentation.ts              # shared presentation flags (safe to read anywhere)
    store/
      useExperienceStore.ts        # createStore composing slices
      slices/
        gameSlice.ts               # active game, current selection, validation results
        entrySlice.ts              # committed ticket entries (cart)
        hostessSlice.ts            # hostess visual state + voice connection state
        checkoutSlice.ts           # checkout stage + ticket reference
        audioSlice.ts              # sound on/off, volume, reduced-motion mirror
    games/
      gameConfig.ts                # GAME definitions + rules (single source for all games)
      validation.ts                # validateSelection(gameId, selection) → result
      quickPick.ts                 # rule-aware random generation
      pricing.ts                   # pricing computation (reads values from src/data/pricing.ts)
    voice/                         # ALL voice logic lives here (model: gpt-realtime-2)
      realtimeClient.ts            # WebRTC lifecycle (connect/disconnect/events)
      instructions.ts              # hostess persona + dynamic language policy (English-first)
      tools.ts                     # tool (function) JSON schemas exposed to the model
      toolHandlers.ts              # tool name → validated store action
      events.ts                    # maps realtime events → hostess state transitions
      types.ts
    checkout/
      orchestrator.ts              # checkout finite-state machine
      reference.ts                 # ticket reference generator (format: BLT-XXXX-XXXX)
      adapters/
        types.ts                   # PaymentAdapter, TicketAdapter interfaces
        presentationPaymentAdapter.ts   # presentation-safe; no real processing
        presentationTicketAdapter.ts    # presentation-safe; no real submission
    audio/
      audioEngine.ts               # Web Audio API graph (master gain, mute)
      sounds.ts                    # sound id → asset + role registry
    utils/
      cn.ts                        # className merge
      id.ts                        # id / reference helpers
      random.ts                    # seedable RNG wrapper for quick-pick + jackpots
      currency.ts                  # formatCOP() — Colombian peso formatting (Intl.NumberFormat)

  data/                            # presentation content values (NOT hardcoded in components)
    pricing.ts                     # per-game prices + Revancha increment (COP)
    jackpots.ts                    # jackpot display figures per game (COP)

  types/
    index.ts                       # shared cross-domain types (re-exports)

public/
  audio/                           # hover.mp3, jackpot.mp3, transition.mp3, celebrate.mp3, ...
  hostess/                         # Lottie per state: hostess-idle.json, hostess-listening.json,
                                   #   hostess-speaking.json, hostess-celebrating.json, hostess-caution.json
```

> Components are colocated by feature, not by type-noise. `lib` holds all non-React logic so it can
> be unit-reasoned and reused by both click and voice paths.

---

## 3. Component breakdown

### 3.1 Server shell
- **`app/page.tsx`** — Server Component. Renders `<ExperienceRoot/>`. No data fetching needed at
  build; stays static. (Currently the create-next-app starter — replaced in Phase 1.)
- **`app/layout.tsx`** — Server Component. Fonts, metadata (cinematic title/description), wraps
  children in `<Providers/>`. (Currently starter metadata — replaced in Phase 1.)

### 3.2 Experience orchestration (client)
- **`ExperienceRoot`** — the single `'use client'` boundary. Subscribes to the store, decides which
  *stage* is visible (`lobby | game | entry | checkout`), mounts the persistent hostess + audio +
  responsible-gaming notice across all stages.
- **`Stage`** — animated cross-fade between stages (Framer Motion `AnimatePresence`).

### 3.3 Lobby
- **`CasinoLobby`** composes `AmbientBackground`, `ParticleField`, `JackpotDisplay`, `GameGrid`.
- **`JackpotDisplay`** animates rolling figures read from `src/data/jackpots.ts`, formatted as COP
  via `formatCOP()` (illustrative presentation values; never hardcoded in the component).
- **`GameCard`** — premium hover state, glow, hover sound; selecting routes to the game stage and
  emits a hostess "selected game" event.

### 3.4 Hostess
- **`HostessStage` / `Hostess`** render purely from `HostessVisualState` (see §6) by swapping
  **Lottie** animations from `public/hostess/`. No business logic. Falls back to a Framer
  Motion/CSS illusion system if final Lottie assets are unavailable (ADR-015).
- **`HostessCaption`** shows live transcript deltas (also satisfies accessibility/clarity).
- **`VoiceControl`** owns the mic toggle and connection indicator; it calls into `realtimeClient`,
  it does not contain WebRTC logic itself.

### 3.5 Games
- **`GamePanel`** picks the right picker by `gameId` and shows `RulesPanel` + `EntrySummary`.
- **`NumberGrid`** generic and rule-driven (count/min/max/no-repeat) — reused by Baloto & MiLoto.
- **`SuperBalotaPicker`**, **`RevanchaToggle`** Baloto-only.
- **`ColorPairPicker`** ColorLOTO: 6 slots, each a (color, number 1–7) pair; enforces "same
  color-number pair cannot repeat" while allowing repeated colors and repeated numbers.
- **`QuickPickButton`** calls `quickPick(gameId)` → a guaranteed-valid selection.

### 3.6 Entry & checkout
- **`EntrySummary`** persistent compact view; **`EntryReview`** full pre-checkout review.
- **`CheckoutFlow`** mounts the orchestrator and renders the stage component for the current state.
- **`PaymentMethodSelect`** uses **method tiles** (e.g. saved card, PSE, Nequi, wallet) and **does
  not capture real card numbers** (see §8).
- **`ConfirmationTicket`** renders the ticket-style reference and triggers hostess celebration.

### 3.7 Shared UI & audio
- `ui/*` primitives carry the visual language (glow, glass, motion-aware).
- `SoundController` + `ResponsibleGamingNotice` are always mounted via `ExperienceRoot`.

---

## 4. Data model — games & ticket entries

All game rules live in **one** place: `lib/games/gameConfig.ts`. UI, validation, quick-pick, and the
voice tool schemas all derive from it. **Never hard-code rule numbers in components.**

### 4.1 Game identifiers & rule types

```ts
export type GameId = 'baloto' | 'miloto' | 'colorloto';
// Revancha is NOT a standalone game — it is a Baloto add-on (see §4.3).

export type ColorId = 'amarillo' | 'azul' | 'rojo' | 'verde' | 'blanco' | 'negro';

// A pool of unique numbers picked from a range (Baloto main, MiLoto).
interface NumberPoolRule {
  kind: 'number-pool';
  count: number;        // how many must be chosen
  min: number;          // inclusive
  max: number;          // inclusive
  allowRepeat: false;   // numbers cannot repeat
}

// A single special ball (Baloto Superbalota).
interface SpecialBallRule {
  kind: 'special-ball';
  min: number;          // 1
  max: number;          // 16
}

// Six color+number pairs (ColorLOTO).
interface ColorPairRule {
  kind: 'color-pairs';
  count: 6;
  colors: ColorId[];        // the 6 available colors
  numberMin: 1;
  numberMax: 7;
  allowRepeatColor: true;   // repeated colors allowed
  allowRepeatNumber: true;  // repeated numbers allowed
  allowRepeatPair: false;   // same (color,number) pair cannot repeat
}
```

### 4.2 Game definitions (values from `BALOTO_SOURCE_DATA.md`)

| Game | Rule | Constraints |
|------|------|-------------|
| **Baloto** | `NumberPoolRule` + `SpecialBallRule` | 5 numbers from **1–43**, no repeats; **1 Superbalota** from **1–16** |
| **MiLoto** | `NumberPoolRule` | 5 numbers from **1–39**, no repeats |
| **ColorLOTO** | `ColorPairRule` | 6 pairs; colors ∈ {amarillo, azul, rojo, verde, blanco, negro}; number 1–7; repeated colors/numbers OK; same pair not twice |

```ts
export interface GameDefinition {
  id: GameId;
  displayName: string;          // "Baloto", "MiLoto", "ColorLOTO"
  tagline: string;              // short cinematic descriptor
  rules: (NumberPoolRule | SpecialBallRule | ColorPairRule)[];
  supportsRevancha: boolean;    // true only for Baloto
  basePrice: number;            // presentation price (illustrative, configurable)
}
```

### 4.3 Revancha (Baloto add-on)
- **Not** a separate game. It is an optional companion to a Baloto entry that **reuses the same
  numbers** and **must be played together with Baloto**.
- Modeled as a boolean on the Baloto selection (`revancha: boolean`), surfaced via `RevanchaToggle`.
- Pricing adds a Revancha increment when enabled. Validation requires a complete Baloto selection
  before Revancha can be enabled.

### 4.4 Selections (in-progress, per game)

```ts
export interface BalotoSelection {
  gameId: 'baloto';
  numbers: number[];          // up to 5 unique, 1..43
  superbalota: number | null; // 1..16
  revancha: boolean;
}
export interface MiLotoSelection {
  gameId: 'miloto';
  numbers: number[];          // up to 5 unique, 1..39
}
export interface ColorLotoSelection {
  gameId: 'colorloto';
  pairs: { color: ColorId; number: number }[]; // up to 6, pair-unique
}
export type GameSelection = BalotoSelection | MiLotoSelection | ColorLotoSelection;
```

### 4.5 Validation result

```ts
export interface ValidationResult {
  complete: boolean;     // selection satisfies all rules → ready to add
  valid: boolean;        // no rule violations among current picks
  errors: string[];      // human-readable, e.g. "Choose 5 numbers (3 selected)"
  remaining: number;     // picks still required (drives hostess prompts + UI hints)
}
```
`validateSelection(gameId, selection)` is **pure** and the *only* gate to committing an entry. Both
the Quick-Pick path and the voice path call it.

### 4.6 Ticket entry (committed) & order

```ts
export interface TicketEntry {
  id: string;                 // local uuid
  gameId: GameId;
  selection: GameSelection;   // a completed selection
  displayPrice: number;       // computed via pricing.ts
  createdAt: string;          // ISO
}

export interface TicketOrder {
  id: string;
  reference: string | null;   // assigned at confirmation: BLT-XXXX-XXXX
  entries: TicketEntry[];
  total: number;
  status: 'building' | 'reviewing' | 'processing' | 'confirmed';
}
```

> **No real card data, PAN, CVV, or payer PII is ever part of these models.** The order carries
> only game selections, a presentation price, and a generated reference.

---

## 5. Voice-agent architecture (OpenAI Realtime)

### 5.1 Trust boundary
- **`OPENAI_API_KEY` lives only on the server.** It is provisioned locally via `.env.local`
  (git-ignored) and read exclusively inside `app/api/realtime/session/route.ts` (and
  `lib/config/env.ts`, guarded by `import 'server-only'`). **It is never exposed client-side and is
  never prefixed `NEXT_PUBLIC_`** (see ADR-018).
- Because the key is now configured, **voice is enabled by default**; the `voice_unavailable` path
  (§5.2) is an exceptional fallback, not the expected state.
- The browser authenticates to OpenAI's Realtime endpoint using an **ephemeral client secret** that
  the server mints per session. Ephemeral secrets are short-lived and scoped to one realtime session.

### 5.2 Server: ephemeral token Route Handler

`POST /api/realtime/session` — model **`gpt-realtime-2`** (via `OPENAI_REALTIME_MODEL`).
1. Read `OPENAI_API_KEY` from env (present in `.env.local`). If absent (e.g. an environment without
   the key) → respond `503 { error: 'voice_unavailable' }` (the client degrades gracefully;
   **no "demo"/"mock" wording**, see §8).
2. Call OpenAI's realtime **client-secrets** endpoint with the standard key, requesting a session
   configured with the hostess model (`gpt-realtime-2`), voice, audio format, the persona
   instructions (`instructions.ts`), and the tool schemas (`tools.ts`).
3. Return only `{ value, expiresAt, model }` to the client — never the standard key, never anything
   else from the upstream response that isn't needed.
4. This handler is `POST` (never cached), runs on the Node runtime, and validates that the request
   originates same-origin.

> Implementation note for Codex: confirm the exact client-secret endpoint, request body shape, and
> event names against the OpenAI Realtime API reference current at build time. Treat the names below
> as the intended *roles*, and bind them to the real API during Phase 4.

### 5.3 Client: `realtimeClient.ts` (WebRTC)
Lifecycle, owned by this module and surfaced to the store via `hostessSlice`:
1. `connect()` — fetch ephemeral token from our Route Handler.
2. Create `RTCPeerConnection`; add the mic track (`getUserMedia({ audio: true })` — requires a user
   gesture; the **mic prompt is triggered by the user tapping `VoiceControl`**).
3. Attach a remote `<audio>` sink for the hostess's voice.
4. Open a **data channel** for realtime events (transcripts, turn detection, tool calls).
5. SDP offer/answer handshake with the OpenAI realtime endpoint, authenticated with the ephemeral token.
6. On the data channel: send session configuration (tools + instructions), then stream events.
7. `disconnect()` — close tracks, data channel, peer connection; reset hostess to `idle`.

### 5.4 Event mapping (`events.ts`)
Realtime events drive **hostess visual state** and **captions** only — they never touch business
state directly:

| Realtime event (role) | Effect |
|---|---|
| user speech started | `HostessVisualState → listening` |
| user speech stopped / model thinking | `→ thinking` |
| assistant audio/transcript streaming | `→ speaking`; append delta to `HostessCaption` |
| response complete | `→ idle` (or `celebrating` after confirmation) |
| connection error / dropped | `→ idle`; `voiceConnectionState → error`; surface graceful retry |

### 5.5 Tools (`tools.ts`) — the model's only levers
The model influences the app **only** through a fixed allow-list of function tools. Each maps to a
validated store action in `toolHandlers.ts`:

| Tool | Args | Action |
|---|---|---|
| `select_game` | `{ gameId }` | switch active game, go to game stage |
| `show_rules` | `{ gameId }` | open rules panel |
| `pick_numbers` | `{ numbers[], superbalota? }` | apply picks (validated; invalid → no-op + spoken correction) |
| `set_color_pairs` | `{ pairs:[{color,number}] }` | apply ColorLOTO pairs (validated) |
| `quick_pick` | `{ gameId? }` | rule-aware random fill |
| `toggle_revancha` | `{ enabled }` | Baloto-only; requires complete Baloto selection |
| `add_entry` | `{}` | commit current selection if complete |
| `review_entry` | `{}` | go to entry review stage |
| `open_checkout` | `{}` | start checkout orchestrator |
| `start_over` | `{}` | reset current selection / order |

### 5.6 Hard rules for the voice layer
- Every tool handler **re-validates** against `gameConfig` before mutating the store. The model
  cannot create an invalid entry or skip a stage gate.
- The voice layer can **never** trigger a "real" payment or submission — `open_checkout` only starts
  the presentation orchestrator (§7).
- The persona (`instructions.ts`) forbids guaranteeing winnings, aggressive pressure, and any
  "demo/mock/test" language; it includes the responsible-gaming posture (§6 caution state, §8).
- If voice is unavailable (no key / permission denied / connection failure), **all flows remain fully
  usable by click.** Voice is an enhancement, never a dependency.

### 5.7 Dynamic language policy (voice only)
- The website **UI is English** in V1 — no full multilingual site translation.
- The hostess **starts in English**. If the user speaks another language (especially **Spanish**),
  the hostess **detects it, responds in that language, and continues** in it until the user switches
  again. This is encoded in `instructions.ts` (the model handles detection + switching natively); it
  is **not** a UI-translation feature.
- Language adaptation affects only the spoken/caption channel. Tool calls and store state are
  language-agnostic, so picks/checkout behave identically regardless of language.

---

## 6. AI hostess state model

The hostess has **two orthogonal state fields** in `hostessSlice`, both rendered by the avatar:

```ts
export type HostessVisualState =
  | 'idle'         // ambient presence, subtle breathing/shimmer
  | 'greeting'     // entrance / first contact
  | 'listening'    // user is speaking (mic active)
  | 'thinking'     // processing a turn / tool call
  | 'speaking'     // delivering guidance (lip/glow sync to audio)
  | 'celebrating'  // confirmation success
  | 'cautioning';  // responsible-gaming / gentle guidance

export type VoiceConnectionState =
  | 'inactive'     // voice not started
  | 'connecting'   // minting token / negotiating WebRTC
  | 'live'         // connected, listening/conversing
  | 'reconnecting'
  | 'error';
```

### 6.1 Visual-state transitions

```
            ┌──────────── greeting ◀── first mount (after gesture) ──────────┐
            ▼                                                                 │
  ┌──▶ idle ──(user speaks / mic on)──▶ listening ──(turn ends)──▶ thinking ─┘
  │     ▲                                                              │
  │     │                                                  (assistant responds)
  │     │                                                              ▼
  │     └────────────────(response complete)───────────────────── speaking
  │
  ├──(checkout confirmed)──▶ celebrating ──(timeout)──▶ idle
  └──(responsible-gaming trigger)──▶ cautioning ──(ack)──▶ idle
```

- `celebrating` is triggered by the checkout machine reaching `confirmed`.
- `cautioning` is triggered by responsible-gaming heuristics (e.g. rapid repeated "start over",
  many entries added quickly) or when the persona chooses to remind the user to play responsibly.
- Visual state is **derived from events**, so click-only users still see `thinking`/`celebrating`
  via store actions (e.g. quick-pick briefly sets `thinking`).

### 6.2 Lottie asset mapping
V1 ships **five Lottie assets** in `public/hostess/` — `hostess-idle.json`, `hostess-listening.json`,
`hostess-speaking.json`, `hostess-celebrating.json`, `hostess-caution.json`. The seven logical
`HostessVisualState` values map onto these five so the asset set stays small while the state machine
stays expressive:

| `HostessVisualState` | Lottie asset | Notes |
|---|---|---|
| `idle` | `hostess-idle` | base loop |
| `greeting` | `hostess-speaking` | played once as an entrance, then → `idle` |
| `listening` | `hostess-listening` | mic active |
| `thinking` | `hostess-listening` | reuse with a subtle slowed/dimmed treatment (no separate asset) |
| `speaking` | `hostess-speaking` | guidance delivery |
| `celebrating` | `hostess-celebrating` | confirmation success |
| `cautioning` | `hostess-caution` | responsible-gaming / gentle guidance |

If final Lottie assets are unavailable, `Hostess.tsx` falls back to a premium **Framer Motion/CSS
illusion system** (breathing, glow, blink, waveform, expression states) keyed off the same five asset
roles (ADR-015) — the state machine is unchanged.

### 6.3 Reduced motion
When the OS/user prefers reduced motion, the avatar swaps elaborate transitions for opacity/scale
crossfades and disables particle-heavy effects (`audioSlice`/reduced-motion mirror + CSS
`prefers-reduced-motion`). Lottie loops play at reduced amplitude or hold a static frame.

---

## 7. Checkout orchestration architecture

### 7.1 Internal vs. user-facing
- **Internally** the checkout is explicitly *presentation-safe*: it routes through adapter
  interfaces whose only implementations are **presentation adapters** that perform **no real
  processing and no real submission**.
- **User-facing**, the flow looks and feels like a complete, premium checkout. No screen, label,
  button, or toast may contain the words **demo, mock, prototype, simulation, or test mode**.

### 7.2 State machine (`orchestrator.ts`)

```
review ──(confirm)──▶ method ──(select method)──▶ verifying ──▶ confirmed
   ▲                                                  │
   └──────────────(back)──────────────┘              (on adapter failure, rare)
                                                       ▼
                                                    failed ──(retry)──▶ method
```

```ts
export type CheckoutStage = 'review' | 'method' | 'verifying' | 'confirmed' | 'failed';
```

- **review** — `CheckoutReview` shows entries, lines, total.
- **method** — `PaymentMethodSelect` shows method *tiles*. **No real card/PAN/CVV capture.**
- **verifying** — `VerificationStage` plays sequential animated sub-steps
  (`authorizing → securing → issuing`) with realistic timing and sound. These are **visual
  orchestration stages**, driven by the presentation adapter, not real network/payment calls.
- **confirmed** — `ConfirmationTicket` renders the ticket reference (`BLT-XXXX-XXXX` from
  `reference.ts`) and triggers hostess `celebrating`.
- **failed** — graceful, retryable (used only to demonstrate robustness; default path always succeeds).

### 7.3 Adapters (`checkout/adapters`)

```ts
export interface PaymentAdapter {
  // Runs the presentation-safe verification stages; resolves with a result.
  authorize(order: TicketOrder, method: PaymentMethod): Promise<PaymentResult>;
}
export interface TicketAdapter {
  // Produces a ticket reference; performs NO real submission.
  issue(order: TicketOrder): Promise<{ reference: string }>;
}
```

- `presentationPaymentAdapter.ts` — resolves after timed stages; never contacts a payment processor;
  never receives or stores card data.
- `presentationTicketAdapter.ts` — generates a local reference; never contacts a Baloto API.
- The adapter boundary is intentionally the seam where a future real integration *would* plug in —
  this is what makes the build "API-ready" without being live. Flags in §8 gate that future swap.

---

## 8. Safety / compliance rules

### 8.1 Hard product rules (from `AGENT_PROTOCOL.md`)
- **User-facing copy must never contain:** `demo`, `mock`, `prototype`, `simulation`, `test mode`.
  - Mitigation: a content-lint guard (grep/CI check, see Phase 8 + `DECISIONS.md`) over
    `src/components/**` and user-facing string constants.
- **No real payment processing**, **no real ticket submission**, **no real card storage**,
  **no real gambling transaction.** Enforced structurally by the adapter pattern (§7.3).
- **No card data capture.** `PaymentMethodSelect` uses method tiles; if any field is shown for
  realism it must not be a real PAN/CVV input, must not persist, and must not transmit. Preferred:
  no card-number field at all.

### 8.2 Secrets
- `OPENAI_API_KEY` is provisioned locally in `.env.local` (git-ignored) and is **server-only**: only
  read in the Route Handler / `env.ts` guarded by `server-only`. **No OpenAI secret may ever be
  prefixed `NEXT_PUBLIC_`** (e.g. `NEXT_PUBLIC_OPENAI_API_KEY` is forbidden — it would ship to the
  browser). No secrets in the client bundle. No fake backend security claims.
- The only client-reachable signal about voice is whether the session route succeeds; the key itself
  never leaves the server, and only an **ephemeral** secret is returned to the browser.

### 8.3 Presentation flags (`lib/config/presentation.ts` + env)

```
PRESENTATION_MODE=true
REAL_PAYMENTS_ENABLED=false
REAL_TICKET_SUBMISSION_ENABLED=false
BALOTO_API_CONNECTED=false
```
- These gate the adapter selection. With the flags above (the only supported V1 values), the
  presentation adapters are always selected. The code should `throw`/refuse if a "real" flag is set
  without a real implementation present — fail safe, never silently attempt a real transaction.
- A public, non-secret toggle may indicate whether voice is *configured* for graceful UI, but the
  authoritative voice availability check is the `503` from the session Route Handler.

### 8.4 Responsible gaming & persona
- Always-mounted, subtle `ResponsibleGamingNotice` (18+, play responsibly).
- Hostess persona: elegant, warm, premium, confident, lightly playful — never pushy, never
  guarantees winnings, never makes unrealistic promises; enters `cautioning` to gently encourage
  responsible play.

### 8.5 Privacy
- No real PII or payment data stored anywhere (memory, localStorage, server). The order holds only
  game selections, presentation price, and a generated reference.

---

## 9. Implementation phases for Codex

Each phase is independently runnable, ends green on `npm run lint` + `npm run build`, and maps to
`ACCEPTANCE_CRITERIA.md` (AC#). Detailed, checkable tasks live in `TASK_BOARD.md`.

| Phase | Theme | Delivers | AC# |
|------|-------|----------|-----|
| **0** | Foundations | Tailwind v4 theme tokens, `config/*`, `types/*`, `src/data/{pricing,jackpots}.ts`, `utils/currency.ts` (COP), Zustand store skeleton + slices, `Providers`, utils. Decide+install `zustand`, `framer-motion`, Lottie renderer. | 18 |
| **1** | Cinematic lobby shell | Replace starter `layout.tsx`/`page.tsx`/`globals.css`; `ExperienceRoot`, `Stage`, `AmbientBackground`, `ParticleField`, `JackpotDisplay` (COP, from `src/data/jackpots.ts`), `GameGrid`/`GameCard`. | 1–4,26 |
| **2** | Games & rules | `gameConfig`, `validation`, `quickPick`, `pricing` (reads `src/data/pricing.ts`, COP); all pickers (Baloto+Superbalota+Revancha, MiLoto, ColorLOTO); `RulesPanel`; `EntrySummary`. | 8,9,10,27 |
| **3** | Hostess (visual) | `HostessStage`/`Hostess` (Lottie + fallback)/`HostessCaption`, visual state machine wired to store events (no voice yet); `cautioning`/`celebrating` hooks. | 5,6,23,30 |
| **4** | Voice agent | `api/realtime/session/route.ts` (`gpt-realtime-2`); `realtimeClient`, `tools`, `toolHandlers`, `events`, `instructions` (English-first + dynamic language); `VoiceControl`. Graceful degrade. | 7,18,28,29 |
| **5** | Entry & checkout | `EntryReview`; `orchestrator` + adapters + `reference`; `CheckoutFlow` stages; `ConfirmationTicket` + celebration. | 11,12,13,14,15 |
| **6** | Audio | `audioEngine`, `sounds`, `SoundController`; hover/jackpot/transition/celebration cues; sound on/off + volume. | 20 |
| **7** | Responsive, motion, a11y | Mobile layouts, `prefers-reduced-motion` everywhere, focus/keyboard, `ResponsibleGamingNotice`. | 19,21,8.4 |
| **8** | Polish & QA | Content-lint guard (no banned words / no exposed key), perf tuning, OG image, full AC sweep. | 16,17,22,24,25 |

Sequencing note: Phase 3 (visual hostess) deliberately precedes Phase 4 (voice) so the avatar and
its state machine are proven from store events before the realtime layer is attached.

---

## 10. Risks & mitigations

| # | Risk | Impact | Mitigation |
|---|------|--------|-----------|
| R1 | `OPENAI_API_KEY` leaks into client bundle | Critical security | Server-only Route Handler + `import 'server-only'` in `env.ts`; never `NEXT_PUBLIC_`; CI grep guard in Phase 8 |
| R2 | Realtime API shape differs from assumptions (endpoints/event names) | Phase 4 rework | Bind to live OpenAI Realtime reference at build time; isolate all API specifics inside `realtimeClient`/`tools`/`events` so UI is unaffected |
| R3 | Mic permission denied / autoplay blocked | Voice unusable | Trigger mic + AudioContext from explicit user gesture (`VoiceControl`); full click-path parity so the experience never blocks |
| R4 | Voice connection drops / latency | Hostess feels broken | `reconnecting`/`error` states with graceful retry; captions; click parity |
| R5 | Model emits invalid picks via tools | Invalid entries | Every tool handler re-validates via `validateSelection`; invalid → no-op + spoken correction |
| R6 | Banned words ("demo/mock/...") slip into UI | Breaks core product rule | Centralize user-facing copy; Phase 8 content-lint/CI guard; review checklist in `TASK_BOARD.md` |
| R7 | Accidental real payment/submission semantics | Compliance breach | Adapter pattern with only presentation implementations; flags fail-safe; no card capture |
| R8 | Heavy animation jank on mobile | Fails "premium" feel | GPU transforms only, device-scaled particle counts, `prefers-reduced-motion`, lazy-mount non-critical effects |
| R9 | Next.js 16 API drift vs. training data | Build/runtime errors | Always consult `node_modules/next/dist/docs/`; App Router + Route Handlers + Server-default confirmed in §0 |
| R10 | Realtime session cost/abuse | Cost overrun | Ephemeral tokens minted per gesture, short-lived; same-origin check on the Route Handler; single concurrent session |
| R11 | Storing payment/PII inadvertently | Privacy/compliance | Data models exclude PII/PAN by design; no persistence of sensitive data |
| R12 | Scope creep beyond presentation intent | Timeline | Phases are AC-mapped; "real integration" explicitly out of V1 and gated behind flags |

---

## Appendix A — Environment variables

| Var | Scope | Default (V1) | Purpose |
|-----|-------|--------------|---------|
| `OPENAI_API_KEY` | server only | _configured in `.env.local`_ | Mint realtime ephemeral tokens. Never client-exposed; never `NEXT_PUBLIC_`. |
| `OPENAI_REALTIME_MODEL` | server only | `gpt-realtime-2` | Model for the hostess realtime session. |
| `PRESENTATION_MODE` | shared | `true` | Master presentation flag. |
| `REAL_PAYMENTS_ENABLED` | shared | `false` | Must remain false in V1; gates payment adapter. |
| `REAL_TICKET_SUBMISSION_ENABLED` | shared | `false` | Must remain false in V1; gates ticket adapter. |
| `BALOTO_API_CONNECTED` | shared | `false` | Must remain false in V1. |

> An `.env.example` documenting these (with empty/placeholder values, **no real key**) is a Phase 0
> task. `.env*` files are git-ignored.

## Appendix B — Definition of done (every phase)
- `npm run lint` passes.
- `npm run build` passes.
- No `OPENAI_API_KEY` (or any secret) in client output.
- No banned user-facing words.
- Touched flows work by click even if voice is off.
- Relevant `ACCEPTANCE_CRITERIA.md` items demonstrably met.
