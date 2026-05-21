# Merchandising System

> **Status:** System-design document (new in v2). Pre-implementation. This is the **heart of the v2
> direction**: the engine that turns the venue from a static dashboard into a living, rotating,
> personalized entertainment floor.
>
> **Companions:** `EXPERIENCE_ARCHITECTURE.md` (macro structure & Acts), `VISUAL_DIRECTION.md`
> (how merchandising looks), `SCENE_SYSTEM.md` (how it composes/moves/sounds). Reference imagery and
> analysis: `agent-workspace/references/`.
>
> **Grounding:** This is a *presentation* merchandising system. All "live" content (winners,
> promotions, recommendations, jackpots, countdowns) is **presentation data** — illustrative,
> non-transactional, no real PII, no banned words, never guaranteeing winnings (`AGENT_PROTOCOL.md`,
> `ARCHITECTURE.md §8`). It rides on the existing engine: store-as-source-of-truth, click/voice
> parity, COP currency, reduced-motion, performance budget.

---

## 1. What "merchandising" means here

Merchandising = **continuously presenting, ranking, rotating, and recommending attractions so the
environment always feels alive, abundant, personalized, and worth exploring.** It is the difference
between a *menu* (here are 3 games, pick one) and a *floor* (look what's featured tonight, here's a
big winner, your jackpot is climbing, the host has picks for you, this draw closes in 2 hours).

Reference direction (see `references/`): **DraftKings Casino** (hero promo carousel, Winners Showcase
ticker, themed game rails like "New Games / Suggested for You / Slingo / Mr. Hand Pay's Picks,"
category chips, badges) and **Zynga Poker** (a single bold hero + a tight row of feature modules).
We take their *merchandising structure and liveliness* and reject their *clutter and low-trust loudness*
(`VISUAL_DIRECTION.md`).

---

## 2. The 3-game problem (read this first)

**The hard constraint:** Baloto's catalog is **three games** — Baloto (with the Revancha add-on),
MiLoto, and ColorLOTO. DraftKings merchandises *hundreds* of titles across its rails. We cannot, and
must not, fake a giant catalog (no inventing fake games — that breaks trust and the no-deception
posture).

**The solution: manufacture depth from facets, not from fake inventory.** A small catalog can fill a
rich, ever-fresh floor when each game is multiplied across orthogonal dimensions:

```
PERCEIVED DEPTH  =  GAMES (3)
                 ×  FRAMINGS (editorial angles on the same game)
                 ×  WAYS-TO-PLAY (how you engage it)
                 ×  LIVE STATE (draw countdowns, jackpot levels, time of day)
                 ×  HOST CURATION (rotating recommendations & picks)
                 ×  SOCIAL PROOF (winners, popularity)
```

### Dimensions of depth

- **Framings** — the same game presented through different editorial lenses, rotating over time:
  *"Tonight's Baloto Draw," "Baloto + Revancha (double your shot)," "MiLoto Daily," "ColorLOTO Color
  Run," "Last Draw — see the numbers."* One game becomes many cards without lying about what it is.
- **Ways-to-play** — *merchandisable methods*, each its own attraction card: **Quick Pick**,
  **Voice Pick** (let the Host choose with you), **Lucky Numbers** (pick a meaningful set),
  **Surprise Me**, **Replay last picks**. These turn "how" into browsable content.
- **Live state** — **draw countdowns** ("Baloto draws in 02:14:33"), **jackpot levels** (climbing),
  **time-of-day framing** ("Tonight's draws"). Time makes the floor genuinely change on its own — the
  cheapest, most honest source of liveliness.
- **Host curation** — **"La Anfitriona's Picks"** rotates a recommended subset with a reason
  ("ColorLOTO is the most colorful way to play tonight").
- **Social proof** — the **Winners Showcase** and popularity cues ("Most played today") give the
  small catalog the energy of a busy venue.

**Design rule:** the floor may have *many cards*, but they always resolve to one of **3 real games**
and **honest ways to play them**. Variety is editorial and live-state-driven, never fabricated
inventory. A card's deeper action always lands on a real game flow.

---

## 3. Content taxonomy — the merchandising "shelf"

Everything on the Floor is one of these content types. (Visual treatment: `VISUAL_DIRECTION.md`.)

| Type | What it is | Baloto instance examples |
|---|---|---|
| **Featured Hero** | The big rotating headline at the top. | Tonight's featured draw; biggest jackpot; seasonal promo; host pick. |
| **Game Rail** | A themed horizontal row of game/framing cards. | *Tonight's Draws*, *Ways to Play*, *ColorLOTO Color Run*. |
| **Curation Rail** | A row driven by the Host/personalization. | *La Anfitriona's Picks*, *Because you played MiLoto*, *Continue / Recently Played*. |
| **Winners Showcase** | A live, streaming row/ticker of recent wins (presentation). | *"Big Win — $20,120 · M••••5 · 13 min ago"* (masked, illustrative). |
| **Jackpot Showcase** | Featured, ticking jackpot figures. | Baloto / MiLoto / ColorLOTO jackpots (COP, from `src/data/jackpots.ts`). |
| **Promotion** | An animated featured/editorial banner (presentation). | *"Tonight is ColorLOTO night"*, *"How to play in 30 seconds."* |
| **Countdown** | A live draw-time clock module. | *"Baloto draws in 02:14:33."* |
| **Discovery / How-to** | Entertaining education modules. | *"New here? Meet the games"*, rules-as-story. |

---

## 4. The rail system

Rails are the Netflix-style backbone of the Floor: stacked, horizontally-scrolling, themed,
**animated** rows.

### 4.1 Rail anatomy
- **Title + optional host voice** ("Tonight's Draws — these close soon").
- **Ordered cards**, each an Attraction (a game framing, a way-to-play, etc.).
- **Live affordances on cards** — countdown, jackpot tick, badge, hover/idle motion.
- **Overflow/peek** — the next card peeks at the edge to signal "more →" (invites horizontal browse).
- **Auto-advance** (slow) + manual scroll; auto-advance yields on interaction.

### 4.2 Rail catalog (initial, tuned to 3 games)
Order is dynamic/personalized (§10–11); this is the default editorial stack top→bottom:

1. **Featured Hero** (not a rail; the headline — §6).
2. **Tonight's Draws** — live, countdown-driven framings of the 3 games. The "what's happening now."
3. **La Anfitriona's Picks** — host-curated, with a spoken reason. The personality rail.
4. **Ways to Play** — Quick Pick, Voice Pick, Lucky Numbers, Surprise Me, Replay. Method-as-content.
5. **Winners Showcase** — streaming recent wins (presentation). Social-proof energy.
6. **ColorLOTO Color Run** — leans into ColorLOTO's inherent visual variety (6 colors) for a vivid,
   merchandisable rail from a single game.
7. **Continue / Recently Played** — session-based; appears once the user has engaged.
8. **Featured Jackpots** — the climbing figures, staged (not a KPI tile row).
9. **How to Play / Discover** — entertaining onboarding for newcomers.

> Not all rails are always present or always in this order — the floor **curates and reorders** by
> session, time-of-day, and host logic (§10–11). Empty/irrelevant rails are dropped, never shown
> hollow.

### 4.3 Card states
Cards are **alive**: idle ambient motion, a richer hover/focus state (lift, light, preview), a press
state with weight/sound, and live data (countdown/jackpot) updating in place. (See
`VISUAL_DIRECTION.md §10` and `SCENE_SYSTEM.md` motion.) Every card is fully operable by keyboard and
click; voice can target any card via the Host (`ARCHITECTURE.md §1.3`).

---

## 5. Rotating attraction system (the rotation engine)

What makes the Floor *continuously alive*. A central, lightweight scheduler drives multiple
**independent rotators** on **offset cadences** so the Floor always has motion but is never all moving
at once.

### 5.1 Rotators

| Rotator | What rotates | Default cadence (tune in QA) | Yields to user? |
|---|---|---|---|
| **Hero rotator** | The Featured Hero attraction | ~8–10s | Yes — pauses on hover/focus |
| **Rail auto-advance** | Cards within auto-advancing rails | ~6–9s, **staggered per rail** | Yes |
| **Winners stream** | New winner entries arrive/scroll | ~4–7s (irregular feels live) | Soft — keeps streaming, calmer |
| **Jackpot tick** | Jackpot figures increment | Continuous, small, smooth | No (ambient) |
| **Countdown** | Draw clocks decrement | Per second | No (ambient) |
| **Host curation** | "Picks" refresh / new recommendation | On entry + periodically / on signal | N/A |

### 5.2 Rotation rules
- **Offset everything.** No two rotators fire on the same beat; the Floor breathes rather than
  pulses. (Pacing: `EXPERIENCE_ARCHITECTURE §8`.)
- **Slow and premium.** Rotation is a curated marquee, not a fast carousel. Luxury cadence.
- **Always interruptible; never hijacks.** Any user engagement pauses nearby rotation immediately;
  it resumes when attention leaves. Rotation invites, never demands.
- **Meaningful change only.** Rotate to *new, relevant* content — never shuffle for the sake of
  motion. Liveliness must feel like a programmed venue, not a screensaver.
- **Reduced-motion:** auto-rotation pauses or becomes gentle crossfades; countdowns/jackpots step
  calmly; everything remains fully usable by manual navigation.
- **Performance:** rotators are cheap timers updating GPU-friendly transforms/text; off-screen rails
  pause; counts scale by device (`ARCHITECTURE.md R8`).

---

## 6. Featured Hero (the headline)

The rotating top-of-floor headline (DraftKings promo-carousel / Zynga hero analog, premium edition).

- **One dominant attraction at a time**, large, lit, alive — with a live hook (countdown / climbing
  jackpot) and **one clear action** (Play / Pick / Explore).
- **Rotation set**: tonight's marquee draw, the biggest jackpot, the active promotion, the host's top
  pick. Curated, not random.
- **Host integration**: she can present/voice the current hero ("Tonight's Baloto is featured — want
  me to set it up?").
- **Restraint**: a *single* confident headline that rotates — never a 4-up wall of equal promo
  banners (the DK pitfall). (`VISUAL_DIRECTION.md §1`, `references/`.)

---

## 7. Winners Showcase (presentation, compliance-critical)

The live social-proof stream — DraftKings' "Winners Showcase" analog. **This is the most
compliance-sensitive module.**

- **Presentation data only.** Illustrative, generated/seeded entries — *not* real users, not real
  transactions, no real PII. Names are masked in the DK style (e.g., `M••••5`).
- **Entertaining liveliness**: entries arrive on the winners-stream cadence (§5.1) with a tasteful
  accent (light + soft stinger), giving the venue a "busy, lucky room" energy.
- **Content per entry**: game, a celebratory label ("Big Win" / "Jackpot" / "Big Multiplier"), a COP
  figure, a masked handle, a relative time ("13 min ago").
- **Hard compliance rails:**
  - **Never imply guaranteed or typical winnings.** No "you could win this," no odds distortion.
  - **No banned words** (`demo/mock/prototype/simulation/test mode`).
  - **Responsible-gaming posture stays present**; the Host never weaponizes winners to pressure.
  - **No real PII / no persistence** of anything resembling personal data.
- The win the *user* achieves (Act IV) may be added to the showcase as a celebratory loop-back
  (`EXPERIENCE_ARCHITECTURE §10`) — still presentation-only.

---

## 8. Promotions & animated featured sections (presentation)

Editorial, animated banners that add color and occasion to the Floor (DK "Promotions" rail analog).

- **Occasion & framing, not offers.** Because there are no real payments/bonuses, promotions are
  **editorial/experiential**: *"Tonight is ColorLOTO night," "Three ways to play in 30 seconds,"
  "Meet La Anfitriona," "Last call — Baloto draws soon."* They merchandise *the experience*, not real
  monetary offers.
- **No fake bonuses / no banned words / no guaranteed outcomes.** If anything resembles a reward
  mechanic, it must be clearly experiential and presentation-safe.
- **Animated and premium** — they move and catch light, but stay on-brand (`VISUAL_DIRECTION.md`).
- Each promo has **one clear action** that lands on a real flow (a game, a way-to-play, the how-to).

---

## 9. Featured Jackpots

The jackpot figures, promoted from KPI tiles to **alive, featured money**.

- **Hero typography, ticking.** Figures climb smoothly (small, continuous increments), formatted COP
  (`formatCOP`, from `src/data/jackpots.ts`). Money looks like money (`VISUAL_DIRECTION.md §1, §7`).
- **Rotatable into the Hero** when one jackpot is the night's headline.
- **Tied to draw countdowns** — "$X · draws in HH:MM:SS" — fusing two liveliness sources.
- **Presentation-safe**: illustrative figures, never a promise.

---

## 10. Host-driven discovery & recommendations

The Host is the floor's **curator and discovery engine** — the thing that makes merchandising feel
*hosted* rather than algorithmic. (Role/voice: `EXPERIENCE_ARCHITECTURE §6`.)

- **She narrates the floor**: introduces the Featured Hero, points out a fresh winner, surfaces "La
  Anfitriona's Picks" with a *reason* ("ColorLOTO is the most colorful way to play tonight").
- **She personalizes** (session signals, §11): "You enjoyed MiLoto — tonight's draw closes in an
  hour, shall I quick-pick it?"
- **She drives discovery by voice or click, identically.** "Show me something fun" → she features a
  curated attraction and moves the floor to it — via the same store actions as a tap
  (`ARCHITECTURE.md §1.3`). Voice is an enhancement; the floor is fully browsable silently.
- **She reacts to liveliness**: a big winner lands → she may acknowledge it warmly (never as pressure).
- **Tone**: concierge warmth + game-show charisma + guide clarity. Never pushy, never guarantees,
  always responsible-gaming-aware (`AGENT_PROTOCOL.md`).

> Implementation note: host recommendations are presentation logic over the 3-game catalog + session
> state; they map to existing voice tools / store actions (`select_game`, `quick_pick`, `show_rules`,
> etc.) — no new privileged powers for the model.

---

## 11. Personalization model (session-only, no PII)

Personalization makes the Floor feel "for you" — within strict privacy limits.

- **Signals (session memory only, in the store):** games viewed, games played, ways-to-play used,
  time on attractions, last entry, time-of-day. **No accounts, no PII, no cross-session persistence,
  no server storage** (`ARCHITECTURE.md §8.5`).
- **Effects:** rail **ordering** (surface relevant rails higher), **"Continue / Recently Played"**
  appearing after first engagement, **host recommendations**, **Featured Hero** bias toward observed
  interest.
- **Cold start:** a strong curated default floor (Tonight's Draws → Host Picks → Ways to Play →
  Winners) so first-time users get a great, lively floor with zero signals.
- **Honesty:** personalization is light, transparent-in-spirit, and never manipulative; it improves
  delight and relevance, not pressure.

---

## 12. Game showcase philosophy

How an individual game is *presented as an attraction* across the merchandising surface (visual detail
in `VISUAL_DIRECTION.md §10`; play-scene in `SCENE_SYSTEM.md`).

- **As a card (in rails):** alive, lit, with identity color, a live hook (jackpot/countdown), a badge
  where earned, and ambient motion. Tapping it = a staged transition into Play (Act III), not a flat
  route change.
- **As the Featured Hero:** a full cinematic showcase — identity color washing the hero zone, the
  Host presenting it, the jackpot looming, one clear action.
- **Each game keeps a distinct sensory identity** (color of light, sound of selection, dressing) so a
  3-game floor still feels varied: Baloto (signature/marquee), MiLoto (clean/daily), ColorLOTO
  (vivid/colorful — its 6 colors are a merchandising asset).
- **Framings reframe the same game honestly** (§2) — "Tonight's Baloto," "Baloto +Revancha," "Replay
  last numbers" are different *cards*, one *game*.
- **The deeper you go, the more focused it gets:** browse (many) → showcase (one) → play (single
  focal table). Merchandising breadth funnels into cinematic focus.

---

## 13. Attraction pacing & merchandising rhythm

(Macro pacing: `EXPERIENCE_ARCHITECTURE §8`; energy mechanics: `SCENE_SYSTEM §7`.)

- **A constant low hum + offset accents.** Always something gently moving (tick, drift, slow
  rotation); periodic accents (new winner, hero rotate, countdown threshold) punctuate it.
- **Stagger cadences** so the floor never all-moves or all-stops.
- **Calm on engagement; resume on return.**
- **Accents earn attention then rest** — contrast keeps them special.
- **Stay under the reveal's ceiling** — the busiest the floor gets is still less than Act IV.

---

## 14. Engagement loops (the merchandising payoff)

(Introduced in `EXPERIENCE_ARCHITECTURE §7`; mechanics here.)

1. **Discovery:** Floor presents → Host recommends → user explores → floor re-merchandises around the
   interest (personalization updates). *No browse dead-ends.*
2. **Play:** card → staged Play → pick/validate/react → add entry → review → reveal → **return to a
   re-merchandised floor** with a "play again / try next" hook.
3. **Liveness:** countdowns/jackpots/winners/hero change autonomously → user re-hooked over time.
4. **Personalization:** signals → better recommendations & ordering → floor feels increasingly yours.
5. **Celebration:** user win → Winners Showcase + Host celebration → social proof energizes floor →
   invitation to play again.

**Guardrail (non-negotiable):** loops drive *delight and liveliness, never compulsion.* The Host
encourages informed, fun, paced play; responsible-gaming presence is always available; no loop uses
pressure, false urgency beyond honest draw times, fake scarcity, or guaranteed-win framing
(`AGENT_PROTOCOL.md`, `ARCHITECTURE.md §8.4`).

---

## 15. Content freshness with static data

How the floor feels "always new" when the underlying catalog (3 games) and data are largely static:

- **Time is the engine of freshness** — draw countdowns and time-of-day framing make the floor
  genuinely different morning vs. night vs. "draw closing soon," with zero new inventory.
- **Rotation reshuffles framings** — the same attractions, recombined and re-headlined over a session.
- **Winners stream** provides a continuous trickle of new (presentation) entries.
- **Jackpots tick** — always a slightly larger number than a moment ago.
- **Host curation refreshes** — picks change, reasons change.
- **Personalization differentiates** — two users (or two visits) see different floors.

This delivers DraftKings-grade liveliness *honestly*, from a small, fixed catalog.

---

## 16. Compliance & guardrails (applies to ALL merchandising)

- **No banned words anywhere:** `demo`, `mock`, `prototype`, `simulation`, `test mode`
  (`AGENT_PROTOCOL.md`; enforced by the Phase-8 content lint).
- **Presentation-safe:** no real payments, ticketing, offers, bonuses, odds, or transactions. Winners
  and promos are illustrative; jackpots are presentation figures.
- **Never guarantee or imply expected winnings.** Social proof ≠ promise.
- **No real PII / no persistence** of personal data; personalization is session-only
  (`ARCHITECTURE.md §8.5`).
- **Responsible gaming is always present and respected** by every loop and the Host persona
  (`ARCHITECTURE.md §8.4`).
- **Accessibility & parity:** every merchandised attraction is fully reachable by keyboard/click with
  the mic off; live regions are announced sanely; reduced-motion supported.
- **Performance:** off-screen rails/rotators pause; GPU-only motion; device-scaled counts.

---

## 17. Mapping to the engine

| Merchandising concept | Engine reality |
|---|---|
| Featured Hero / rails / showcases | new presentation components replacing `GameGrid`/`JackpotDisplay`, mounted in the lobby Scene |
| Attraction → action | resolves to existing store actions (`setActiveGame`, `quick_pick`, etc.) and game flows |
| Rotation engine | lightweight timers in the client store driving GPU-friendly UI; pauses off-screen |
| Winners / promos / countdowns | **new presentation data** in `src/data/*` (alongside `jackpots.ts`, `pricing.ts`), illustrative |
| Personalization | session slice in the Zustand store; no persistence |
| Host curation | presentation logic over catalog + session, expressed via existing voice tools / store actions |
| Jackpots | unchanged source (`src/data/jackpots.ts`), re-presented as alive/featured |

New work is **presentation + data**, not changes to data models, validation, the voice trust boundary,
the checkout adapter pattern, or any safety rule.
