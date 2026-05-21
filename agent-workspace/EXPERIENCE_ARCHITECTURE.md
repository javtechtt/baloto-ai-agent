# Experience Architecture

> **Status:** Direction document (v2). Pre-implementation. Defines *what the experience is* and *how
> it is composed* at the macro level.
>
> **What changed in v2:** The direction evolved from a *single-focal cinematic show* to an
> **entertainment-first merchandising platform** — DraftKings-casino merchandising energy and
> Netflix-style attraction lobbies, made premium and AI-hosted. The lobby is no longer one focal
> subject revealed at a time; it is a **living, rotating, personalized casino floor** that constantly
> presents featured attractions, rotating showcases, animated promotions, winners, jackpots, and
> host recommendations. The cinematic, hosted, premium *soul* of v1 is kept; the lobby's *job*
> changes from "stage one thing" to "merchandise an alive floor of things."
>
> **Companion docs:** `MERCHANDISING_SYSTEM.md` (the rotating-attraction & content engine — the new
> heart of the product), `VISUAL_DIRECTION.md` (art direction), `SCENE_SYSTEM.md` (scene/motion/sound
> system). Reference imagery in `agent-workspace/references/`.
>
> **Precedence:** These four docs govern **experiential layout, composition, merchandising, and feel**
> and supersede the layout/visual guidance in `PRODUCT_DEFINITION.md` and `ARCHITECTURE.md §3`. The
> **technical contract is unchanged** — `ARCHITECTURE.md` still governs the stack, the store as single
> source of truth, the voice trust boundary, the checkout adapter pattern, and all safety rules. We
> are re-staging on the same engine.

---

## 0. The shift, in one line

**We are not building a dashboard the user operates, and not a single show we reveal — we are building
a living entertainment floor that continuously merchandises attractions to the user, hosted by an AI
who acts as concierge, game-show host, and entertainment guide.**

The build is still structurally a dashboard (header band, equal-weight card grid, KPI jackpot tiles,
corner hostess widget). That is the opposite of an attraction platform. The fix is a **merchandising
floor**: a hero that rotates featured attractions, animated content rails (Netflix-style), a live
winners showcase, animated promotions, draw countdowns, and an AI host who curates and recommends —
all alive, all the time.

---

## 1. The mental model: a hosted, alive merchandising floor

Hold four ideas at once:

1. **It is a floor that merchandises, not a page that informs.** The environment's primary job is to
   *present and rotate attractions* — to constantly make the next thing look exciting and worth
   tapping. Like DraftKings Casino's lobby or a Netflix home screen, it is a curated, animated wall
   of opportunities — but premium, cinematic, and hosted.
2. **It is alive and rotating, never static.** Featured content rotates, rails auto-advance, jackpots
   tick, winners stream in, promos animate, countdowns run. Returning even seconds later, *something
   has changed.* (See `MERCHANDISING_SYSTEM.md` for the rotation engine.)
3. **It is hosted and personalized.** The AI host is the floor's curator and MC — she recommends,
   reacts to wins, introduces featured attractions, and tailors the floor to the session. She is the
   through-line character across the whole journey.
4. **It is still cinematic and premium.** Merchandising density is delivered with luxury restraint and
   atmosphere — *not* the cluttered, screaming iGaming look. Alive ≠ noisy. (See `VISUAL_DIRECTION.md`
   and the "what to avoid" note in `references/`.)

### Shared vocabulary (used across all four docs)

| Term | Meaning |
|---|---|
| **The Venue / The Floor** | The persistent, living, merchandised environment. |
| **The Host** ("La Anfitriona") | The AI hostess as curator + game-show MC + guide. The through-line character. |
| **Act** | A chapter of the emotional arc (five total). Maps to engine `stage`s. |
| **Scene** | A staged composition within an Act (defined in `SCENE_SYSTEM.md`). |
| **Featured Hero** | The large, rotating headline attraction at the top of the Floor. |
| **Rail** | A horizontal, themed, animated row of attraction cards (Netflix-style). |
| **Showcase** | A merchandising module that is not a game rail — winners, jackpots, promotions. |
| **Attraction** | Anything merchandisable: a game, a way-to-play, a jackpot, a draw, a promo. |
| **The Camera** | The conceptual viewpoint for *Act-to-Act* transitions (lobby→play→reveal). |

---

## 2. Emotional pacing — the five-Act arc (unchanged spine, new Act II)

The journey is still one rising-and-resolving emotional curve; pacing is still the product. Act II
("Invitation") is the part that changes most: it becomes the **merchandising Floor** — sustained,
active, browsable excitement rather than a single spotlighted attraction.

```
energy
 10 |                                                  ┌── IV ──┐
  8 |                          ┌──────── III ──────────┘        │
  6 |        ┌──── II (Floor) ─┘   (active, rotating, ~6-7      │
  4 |   ┌─ I ┘   sustained browse  sustained, not a single peak)└── V ──┐
  2 | ──┘                                                                └────
    +----------------------------------------------------------------------→ time
        Arrival   The Floor (merchandising)   Play       The Reveal    Afterglow
```

| Act | Name | Felt state | Energy | Engine `stage` |
|---|---|---|---|---|
| **I** | **Arrival** | Awe, "I've entered somewhere special." | 3 → 5 | first paint of `lobby` |
| **II** | **The Floor** | Pull, delight, discovery — "so much to explore, what do I want?" | **5 → 7, sustained & lively** | `lobby` (merchandising) |
| **III** | **Play** | Focus, agency, playful tension. | 6 → 8 | `game` |
| **IV** | **The Reveal** | Crescendo → release. The climax. | 8 → 10 → 7 | `entry`→`checkout`→`confirmed` |
| **V** | **Afterglow** | Pride, warmth — *then re-merchandise* back onto the Floor. | 4 → 5 | post-`confirmed` |

**Pacing rules (updated)**

- **Act II runs hot but flat-topped, not peaked.** The Floor sustains a lively ~6–7 energy through
  constant rotation and motion — it never drops to "static page," but it must not out-shout the
  reveal. Excitement here is *breadth and liveliness*, not a single climax.
- **The single loudest moment is still the confirmation reveal (Act IV).** The Floor's busy energy
  must stay below it.
- **Act III deliberately calms** relative to the Floor — play is intimate and focused.
- **Afterglow loops back into merchandising.** After the win, the Host re-merchandises the Floor
  ("play again," "try ColorLOTO next," "tonight's MiLoto draw closes soon") — closing the engagement
  loop (§7) rather than dead-ending.

---

## 3. Cinematic scene hierarchy (updated)

Composition is still **Acts → Scenes → Layers → Content**, but the lobby Scene is now a *merchandising
scene* with internal structure rather than a single focal subject.

```
EXPERIENCE (the hosted Floor)
└── ACT (emotional chapter, 5 total)
    └── SCENE (one composition with one camera + lighting state)
        ├── ENVIRONMENT LAYERS (the living venue — SCENE_SYSTEM §2)
        ├── THE HOST (placed per Act — §6)
        └── CONTENT
            ├── [Merchandising scenes] FEATURED HERO + RAILS + SHOWCASES
            │     (hierarchy of focus, not a single subject — MERCHANDISING_SYSTEM)
            └── [Cinematic scenes] ONE FOCAL SUBJECT (play table / trophy)
```

**The focus rule, revised:**
- **Merchandising scenes (the Floor)** have a **hierarchy of focus**, not a single subject: one
  dominant **Featured Hero**, then a clearly ranked stack of animated **rails** and **showcases**
  below. The eye still has an unambiguous *first stop* (the hero), then a guided path down the floor.
  Browsing/scrolling is expected here.
- **Cinematic scenes (Play, Reveal)** keep the strict **single-focal-subject** discipline from v1 —
  the table, the trophy. No rails, no browse; full cinematic focus.

This split is the core reconciliation of v2: **merchandise breadth on the Floor; focus hard during
Play and the Reveal.**

---

## 4. Hero experience — Arrival + the Featured Hero

Two layers of "hero":

### 4.1 The Arrival moment (Act I) — unchanged intent
Open near-dark; the room/broadcast ignites into depth; the Host arrives and greets; one confident
line of welcome; the Floor then comes alive beneath/around her. (Reduced-motion: graceful fade.) The
Arrival establishes *place, scale, and host* before the merchandising begins — so the Floor feels
like *somewhere you entered*, not a page that loaded.

### 4.2 The Featured Hero (top of the Floor, Act II) — new
The persistent, **rotating headline** at the top of the merchandising Floor — the analog of
DraftKings' promo carousel / Zynga's hero banner, done cinematically.

- **One dominant attraction at a time,** large and alive: tonight's marquee draw, a featured jackpot,
  a seasonal promotion, or a host-recommended game.
- **It rotates** on a slow, premium cadence and on host/user cue (`MERCHANDISING_SYSTEM.md` §5).
- **It always offers one clear action** (Play / Pick / Explore) and a live hook (a climbing jackpot,
  a draw countdown).
- **The Host can present it** ("Tonight's Baloto is featured — shall I set you up?").
- **Restraint:** one hero, one promise, one action. Not a four-up promo wall of equal banners (the DK
  pitfall). Premium = a confident single headline that rotates.

---

## 5. Attraction hierarchy & rotation (now a system)

The static 3-up game grid and KPI jackpot row are replaced by a **multi-tier merchandised floor**.
Full spec in `MERCHANDISING_SYSTEM.md`; the macro hierarchy:

- **Tier 1 — Featured Hero** (§4.2): the rotating headline.
- **Tier 2 — Rails** (Netflix-style): themed, animated rows — e.g. *Tonight's Draws*, *Ways to Play*,
  *La Anfitriona's Picks*, *ColorLOTO Color Run*, *Continue / Recently Played*.
- **Tier 3 — Showcases**: non-rail merchandising modules — **Winners Showcase** (live, streaming),
  **Featured Jackpots**, **Animated Promotions**.
- **Tier 4 — Ambient**: the living venue itself (light, haze, distant counters) under all of it.

**Everything rotates** — the hero, the rails' contents, the winners stream, the jackpot figures — so
the Floor is *continuously alive*. Rotation is slow, premium, and **always yields to user
engagement** (it invites; it never hijacks). The rotation engine, cadence, and rules live in
`MERCHANDISING_SYSTEM.md` §5.

> **The 3-game reality (critical):** Baloto has **three games** (Baloto +Revancha, MiLoto, ColorLOTO)
> — not hundreds. The Floor must feel deep and ever-fresh **without faking a giant catalog.** Depth is
> manufactured from *editorial framings × ways-to-play × live draw state × host curation × winners/
> jackpots*, not from inventing fake titles. This is the central design problem and is solved in
> `MERCHANDISING_SYSTEM.md §2`.

---

## 6. The Host — concierge + game-show host + entertainment guide

The Host is promoted from corner widget (`HostessStage.tsx` `fixed bottom-right`) to the **floor's
curator and MC**. She now wears three hats, blended:

| Hat | What it means | Where it shows |
|---|---|---|
| **Concierge** | Knows you, anticipates, sets things up, removes friction. | Recommendations, "shall I set up tonight's Baloto?", guiding picks, smoothing checkout. |
| **Game-show host** | Energy, charisma, builds anticipation, celebrates. | Featured Hero intros, the draw countdowns, the reveal/celebration. |
| **Entertainment guide** | Curates the floor, points out what's worth your time. | "La Anfitriona's Picks," narrating rails, surfacing winners ("someone just won big on MiLoto"). |

### Presence by Act (updated for the Floor)

| Act | Host presence | Role |
|---|---|---|
| **I — Arrival** | Full, center, greeting. | Host receives you. |
| **II — The Floor** | **Co-lead curator.** Present beside the merchandising, narrating & recommending; she scales to share the frame with the rails, never shrinking to a bubble. | Concierge + guide. |
| **III — Play** | Attentive companion, stepped aside, reacting to picks. | Concierge. |
| **IV — The Reveal** | Full presence, MC. | Game-show host. |
| **V — Afterglow** | Warm, then re-merchandises the Floor. | Guide + concierge. |

Rules carried from v1: she is *in the room* (composited, lit), not in a glass panel; she reacts to
the moment via her existing state machine (`idle/greeting/listening/thinking/speaking/celebrating/
cautioning/guiding`); **voice-optional, presence-mandatory** (captions carry her with the mic off);
calm and premium, never a nagging mascot. New: her recommendations and reactions are **driven by the
merchandising/personalization model** (`MERCHANDISING_SYSTEM.md §10–11`) and always route through the
same store actions as clicks (`ARCHITECTURE.md §1.3`).

---

## 7. Engagement loops

The Floor is built around loops that keep the experience *alive and entertainment-first*. Each loop is
a reason for the environment to change and for the user to lean back in.

1. **Discovery loop** — Floor presents → Host recommends → user explores an attraction → Floor
   re-merchandises around that interest. (Browse never dead-ends.)
2. **Play loop** — pick → validate/react → add entry → review → reveal → **back to the Floor** with a
   "play again / try next" merchandised hook.
3. **Liveness loop** — draw countdowns run, jackpots tick, winners stream, hero rotates → the
   environment changes on its own → the user is repeatedly re-hooked. (Time-based, presentation-safe.)
4. **Personalization loop** — session signals (what you viewed/played) → Host recommendations &
   rail ordering adapt → the Floor feels increasingly "for you." (Session-only, no PII.)
5. **Celebration loop** — a win → Winners Showcase + Host celebration → social proof energizes the
   Floor → invitation to play again.

Loops are detailed in `MERCHANDISING_SYSTEM.md §14`. **Guardrail:** loops create *liveliness and
delight*, never pressure. Responsible-gaming posture and the no-aggression persona rule
(`AGENT_PROTOCOL.md`) bound every loop — the Host nudges toward fun and informed play, never toward
compulsive play.

---

## 8. Attraction pacing

How the Floor modulates energy over time so it stays exciting without becoming exhausting.

- **Sustained liveliness, rhythmic accents.** A constant low hum of motion (rotation, ticking,
  drifting light) punctuated by periodic accents (a new winner lands, the hero rotates, a countdown
  hits a threshold). Rhythm, not relentless flashing.
- **Stagger, don't synchronize.** Rails, winners, jackpots, and hero rotate on **offset cadences** so
  the Floor always has *something* moving but is never all moving at once (that would read as chaos).
- **Earn the eye, then rest it.** After an accent (a big-win flash), the Floor settles briefly before
  the next. Contrast keeps accents meaningful.
- **The Floor yields to focus.** The instant the user engages an attraction, ambient rotation calms so
  the user can think — then resumes when they return.
- **Energy ceiling stays under the reveal.** (See §2.) Per-scene/merch energy mechanics:
  `SCENE_SYSTEM.md §7` and `MERCHANDISING_SYSTEM.md §13`.

---

## 9. Cinematic flow (Act-to-Act)

Movement *between Acts* is still motivated camera work over a persistent venue (not page swaps).
Within Act II, the user **browses the Floor** (scroll/rails) — that is merchandising navigation, not a
camera move. Between Acts, the camera moves:

- **Floor → Play:** push in toward the chosen attraction; the Floor recedes into a focused pool.
- **Play → Floor:** pull back; the Floor re-blooms and re-merchandises.
- **Play → Reveal:** push toward the moment; periphery falls away; build tension.
- **Reveal → Afterglow → Floor:** bloom (win) → settle (pride) → the Floor returns, freshly
  merchandised.

Principles unchanged: continuity of place (environment layers carry across cuts), direction encodes
meaning (deeper = commit, back = browse), the Host bridges every cut, no two transitions feel
identical, reduced-motion degrades to fades that preserve the room (`SCENE_SYSTEM.md §5`).

---

## 10. Confirmation celebration (the climax — Act IV) — unchanged, with a loop-back

Still the emotional payoff and the one place the full energy budget is spent: **build → held beat →
bloom**, the Host as MC celebrating *with* the user, the whole venue (light/sound/atmosphere)
crescendoing, the ticket presented as a **trophy**, not a receipt. (`VISUAL_DIRECTION.md §11`,
`SCENE_SYSTEM.md` choreography.)

**New in v2:** after the bloom, **Afterglow re-merchandises** — the Host adds the win to the Winners
Showcase, then guides the user back onto a freshly arranged Floor ("Beautiful. Want to run tonight's
MiLoto too?"). The climax feeds the engagement loop instead of dead-ending. Compliance unchanged:
never guarantee winnings, responsible-gaming presence stays available, no banned words.

---

## 11. How this maps onto the existing engine

| Engine today | Becomes (experientially) | Notes |
|---|---|---|
| `stage:'lobby'` first paint | **Act I — Arrival** | Host greeting state exists. |
| `stage:'lobby'` browsing | **Act II — The Floor** (Featured Hero + rails + showcases) | `GameGrid`/`JackpotDisplay` replaced by the merchandising system. |
| `stage:'game'` | **Act III — Play** (lit table, single focal) | Pickers/validation/pricing unchanged. |
| `stage:'entry'` | **Act IV setup** (anticipation) | `EntryReview` re-staged. |
| `stage:'checkout'` | **Act IV** (held breath) | Adapter pattern unchanged. |
| `checkoutStage:'confirmed'` | **Act IV climax → Act V → re-merchandise** | `ConfirmationTicket` → trophy; then back to Floor. |
| `HostessStage` corner widget | **The Host as floor curator/MC** (§6) | No longer `fixed bottom-right`. |
| `Stage` crossfade | **Act-to-Act camera transitions** (§9) | Floor browsing is separate (scroll/rails). |
| *(none yet)* | **Merchandising system** (rotation, rails, winners, promos, countdowns) | New layer — `MERCHANDISING_SYSTEM.md`. |

No change to data models, validation, voice trust boundary, checkout safety, store-as-source-of-truth,
COP formatting, reduced-motion, click-parity, or the no-banned-words rule.

---

## 12. Anti-patterns — what we abandon (and what we must NOT over-correct into)

| Abandon (dashboard tell) | Replace with | But avoid over-correcting into |
|---|---|---|
| Static equal-weight card grid | Rotating Featured Hero + ranked animated rails | A cluttered, screaming wall of equal banners (the DK overload) |
| KPI stat-tile jackpots | Alive, featured, ticking jackpot showcases | Numbers flashing everywhere for no reason |
| Corner hostess widget | Host as floor curator/MC | A host that talks over everything / nags |
| "Everything static, visible at once" | Continuous rotation & liveliness | Everything moving at once (chaos) |
| Instruction/concierge side panel | Host-driven, in-context discovery | Tooltips and helper pills everywhere |
| One uniform crossfade | Motivated Act-to-Act camera + smooth rail motion | Janky, heavy, laggy motion (perf budget) |
| Generic SaaS glass panels | Atmospheric, lit, premium merchandising surfaces | Loud, low-trust iGaming gradients & hard neon |
| Faking a huge catalog | Editorial depth from 3 games (`MERCHANDISING_SYSTEM §2`) | Inventing fake games/titles |

The two failure modes are equally bad: **dead static dashboard** *and* **noisy cluttered casino**.
The target is the narrow, premium middle — **alive but curated; abundant but ranked; exciting but
trustworthy.**

---

## 13. Open questions (decide before implementation)

1. **Floor navigation model** — vertical scroll through stacked rails (Netflix/DK) vs. a more
   contained, camera-paged floor. Lean: **vertical scroll for the Floor** (it's what "merchandising
   lobby" means), cinematic camera only for Act transitions.
2. **Auto-rotation cadences** — hero vs. rails vs. winners vs. jackpots need *offset* timings
   (`MERCHANDISING_SYSTEM §5`, §13). Needs a felt-timing pass.
3. **How real does "live" feel** — draw countdowns and winners are presentation data; how frequently
   do they update to feel live without feeling fake? (Presentation-safe; see compliance.)
4. **Personalization depth** — pure session heuristics vs. anything persisted. Lean: **session-only,
   no PII** (privacy rule, `ARCHITECTURE.md §8.5`).
5. **Per-game relighting of the Floor** — does the Floor recolor toward the focused/featured game?
   (Recommended; `VISUAL_DIRECTION.md` palette.)
6. **Host omnipresence on the Floor** — always visible curator vs. summoned. Lean: **always present
   but unobtrusive**, scaling up when she speaks/recommends.
