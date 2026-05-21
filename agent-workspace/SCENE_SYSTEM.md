# Scene System

> **Status:** System-design document (v2). Pre-implementation. Companions:
> `EXPERIENCE_ARCHITECTURE.md` (macro structure & Acts), `MERCHANDISING_SYSTEM.md` (rotating-attraction
> & content engine), `VISUAL_DIRECTION.md` (art direction). Reference imagery:
> `agent-workspace/references/`.
>
> **What changed in v2:** The lobby Scene is now the **Merchandising Floor** — a multi-rail, rotating,
> browsable composition (Featured Hero + rails + showcases) rather than a single spotlighted subject.
> This doc adds the floor's composition, the merchandising layers, environmental motion philosophy, and
> attraction pacing within scenes. Play and Reveal scenes keep the strict cinematic single-focal
> discipline.
>
> **Grounding:** A "Scene" is rendered by the store's `stage` machine; camera transitions replace the
> `Stage.tsx` crossfade; the layer stack replaces flat stacked panels. Technical contract,
> store-as-source-of-truth, voice/click parity, reduced-motion, and safety rules unchanged.

---

## 1. Two kinds of Scene

Every Scene has one camera, one lighting state, one host placement, one soundscape, one energy target.
But Scenes now come in two compositional kinds:

| Kind | Composition rule | Where | Navigation |
|---|---|---|---|
| **Merchandising scene** | **Hierarchy of focus:** one dominant Featured Hero, then ranked animated rails/showcases. | The Floor (Act II), Afterglow re-merchandise (Act V). | User **browses** (vertical scroll + horizontal rails). |
| **Cinematic scene** | **Single focal subject** — one thing, no rails, full focus. | Arrival, Play, Reveal. | **Camera** moves between scenes; user acts on one subject. |

This split is the core v2 reconciliation: **merchandise breadth on the Floor; focus hard in Play and
the Reveal.** (`EXPERIENCE_ARCHITECTURE §3`.)

### Scene contract (design schema)
`act` · `kind` (merchandising | cinematic) · `focalSubject` *or* `floorComposition` · `camera` ·
`lighting` · `hostPlacement` · `soundscape` · `energy` (0–10) · `layers` · `entersFrom`/`exitsTo`.

A cinematic scene cannot exist without a single declared `focalSubject`. A merchandising scene cannot
exist without a declared **rank order** of hero → rails → showcases (no equal-weight grids).

---

## 2. The layer stack (composition + environmental storytelling)

Back-to-front layers, shared by all scenes. Layers **persist across scene changes** (one continuous
venue); transitions re-light/re-frame rather than swap. The merchandising content lives in the
midground.

```
   FAR  ┌──────────────────────────────────────────────┐  slowest parallax
        │ 1. SKY / DEPTH       far atmosphere, distant   │
        │                      glow, the venue beyond     │
        │ 2. ATMOSPHERE        haze, light beams, motes    │
        │ 3. MERCH MIDGROUND   FEATURED HERO + RAILS +     │  ← the Floor lives here
        │                      SHOWCASES (merch scenes)    │
        │                      / the SPOTLIGHT subject      │
        │                      (cinematic scenes)           │
        │ 4. STAGE             near floor where the user    │
        │                      acts (the play table)        │
        │ 5. THE HOST          the character, lit into the   │
        │                      room; curator on the Floor    │
        │ 6. FOREGROUND        intimate dressing, DOF bokeh  │
   NEAR │ 7. HUD / CHROME      sound, voice, captions,        │  no parallax (fixed)
        └──────────────────────────────────────────────┘  responsible-gaming notice
```

- **Layers 1–2** carry "alive at rest"; never fully stop (within budgets).
- **Layer 3** is the merchandising midground (Floor) *or* the single focal subject (cinematic scenes).
- **Layer 4** is interaction (the lit table, Act III).
- **Layer 5 (Host)** moves through the stack by Act — center (Arrival), curating beside the rails
  (Floor), aside (Play), MC (Reveal).
- **Layer 7** is the only non-diegetic layer: persistent humble chrome.

> Contrast with today: everything is composited on one flat plane (background + stacked glass panels +
> corner aside). The layer stack converts that into a *room with a floor of attractions*.

---

## 3. Environmental storytelling

The environment narrates passively so the Host and copy don't have to.

- **Alive at rest** — haze drifts, light sweeps, jackpots tick, a far counter glows, the hero slowly
  rotates. Idle ≠ dead.
- **Reacts to the journey** — warms/brightens as the user commits, tightens during play, crescendos at
  the win, re-merchandises after.
- **Anticipation is environmental** — peeking rail cards, "up next" glow, draw countdowns, the Host's
  glance toward a pick.
- **Liveliness tells "this is a busy, lucky room"** — the winners stream, ticking jackpots, and
  rotation are the venue's social/temporal storytelling. (Presentation-safe; `MERCHANDISING_SYSTEM §7`.)
- **Continuity tells "you never left"** — persistent layers across cuts read as one evening in one
  place.

---

## 4. The Floor scene (merchandising composition)

The Act II Scene — the new center of gravity. It is a **vertically browsable, ranked stack** in the
merchandising midground (full behavior: `MERCHANDISING_SYSTEM.md`).

```
  ┌───────────────────────────────────────── camera: mid, room revealed in depth
  │  FEATURED HERO   (rotating headline, one action, live hook)        ← focal anchor
  │  ─ rail ─  Tonight's Draws        (live countdowns)                ← ranked
  │  ─ rail ─  La Anfitriona's Picks  (host curation)                  │
  │  ─ rail ─  Ways to Play           (quick/voice/lucky/replay)       │  vertical
  │  ─ show ─  Winners Showcase       (streaming, presentation)        │  browse
  │  ─ rail ─  ColorLOTO Color Run    (vivid single-game depth)        │
  │  ─ rail ─  Continue / Recently    (session)                        │
  │  ─ show ─  Featured Jackpots      (alive, ticking)                 ▼ subordinate
  └───────────────────────────────────────── Host (layer 5) curating beside it
```

- **One focal anchor (the Hero)**, then a ranked, lit, animated stack — never an equal grid.
- **The Host is present as curator** (layer 5), narrating/recommending, scaled to share the frame.
- **Rotation runs** (hero, rails, winners, jackpots, countdowns) on offset cadences (§7,
  `MERCHANDISING_SYSTEM §5`).
- **Browsing is the navigation** here (scroll + horizontal rails); camera moves only happen on
  Act transitions (§5).
- **Lighting ranks the floor** — hero and active rail in light, the rest falling off.

---

## 5. Cinematic flow & transitions (Act-to-Act)

Movement *between Acts* is motivated camera work over the persistent venue (not page swaps). *Within*
the Floor, the user browses (scroll/rails) — merchandising navigation, not a camera move.

### 5.1 Principles
- **Continuity of place** — layers 1–2 (and usually the Host) carry across cuts; only the focal
  content + camera change.
- **Direction encodes meaning** — push in/deeper = commit; pull back/wider = browse/retreat; rise/
  bloom = climax.
- **The Host is the match-cut** — present before/during/after every cut.
- **No two transitions feel identical** — Arrival builds, Floor glides up alive, Play focuses, the
  Reveal crescendos, Afterglow settles then re-merchandises.

### 5.2 Named transitions
| From → To | Camera | Lighting | Feel |
|---|---|---|---|
| (boot) → **Arrival** | black → ignition; room assembles in depth | bloom from dark | awe |
| **Arrival → Floor** | settle; the floor comes alive beneath the Host | room-lit, rails illuminate | "come explore" |
| **Floor → Play** | **push in** to the chosen attraction; floor recedes | tighten to a focused pool | commit, lean in |
| **Play → Floor** | pull back; floor re-blooms & **re-merchandises** | room re-lights | browse again |
| **Play → Reveal** | push toward the moment; periphery falls away | anticipatory tightening | rising tension |
| **Reveal (climax)** | rise/bloom; widest, brightest | crescendo bloom; cool→gold | release, triumph |
| **Reveal → Afterglow → Floor** | bloom → soft settle → floor returns | warm calm → re-lit floor | pride → re-engage |

### 5.3 Reduced motion
Camera pushes/pulls degrade to gentle crossfades **without dismantling the environment** (continuity
preserved by not tearing the room apart); rail auto-advance pauses; floor remains fully browsable.

---

## 6. Environmental motion philosophy (the system)

(Visual texture: `VISUAL_DIRECTION §9`.)

- **One easing language** — a single family of slow, weighted, cinematic eases everywhere, so motion
  feels authored by one hand. No springy defaults.
- **Three motion registers:**
  1. **Ambient life** — perpetual, low-amplitude (haze, light drift, jackpot tick, Host breathing,
     slow card idle). Never stops (except reduced-motion).
  2. **Reactive motion** — responses to the user (a pick lands with weight, a card answers a hover,
     the Host turns). Immediate, smooth.
  3. **Beat motion** — authored moments (hero rotate, a winner landing, camera moves, the reveal).
     Rare, deliberate, spent for impact.
- **Merchandising rotation is choreographed, not coincidental** — rotators run on **offset cadences**
  (`MERCHANDISING_SYSTEM §5`) so the floor breathes (always something moving, never all moving). This
  is the difference between a *living programmed venue* and a *pulsing screensaver*.
- **Layered parallax** drives depth across all layers, on camera moves and subtle pointer/device tilt.
- **Motion obeys hierarchy and serves focus/direction** — it points the eye and signals liveliness;
  decorative motion that points nowhere is cut. Equal motion everywhere = the DK-in-motion failure.
- **Performance** — GPU transforms/opacity only; off-screen rails/rotators pause; device-scaled
  counts; lazy-mounted beats (`ARCHITECTURE.md R8`). Reduced-motion collapses registers 2–3 to
  crossfades and freezes register 1 to a calm hold.

---

## 7. Attraction energy & pacing (the modulation system)

Energy is the room's *pull*, modulated per Scene to follow the Act curve (`EXPERIENCE_ARCHITECTURE §2,
§8`). The Floor is the new case: **sustained, lively, flat-topped** energy rather than a single peak.

### 7.1 Channels
| Channel | Low energy | High energy |
|---|---|---|
| Light | dim, narrow pools, low contrast | bright, broad, high contrast, bloom |
| Saturation | muted, cool | saturated, warm/gold |
| Motion amplitude | slow ambient drift | larger beats, sweeping moves |
| Rotation activity | slow / paused | active offset rotation (Floor) |
| Sparkle density | near-zero | generous (peak/win only) |
| Soundscape | sparse soft bed | full bed + stingers + swell |
| Host | calm, still | animated, forward, radiant |

### 7.2 Rules
- **Floor = sustained ~6–7, flat-topped.** Constant rotation/liveliness, periodic accents — never a
  single climax, never dropping to "static page."
- **One loud focal at a time; calm surround.** On the Floor, high energy concentrates on the hero and
  the active rail; the rest stays quiet so hierarchy reads. (The dashboard *and* the DK lobby both
  fail by making everything medium-energy at once → noise.)
- **Stagger, never synchronize** — offset cadences keep the floor alive but not chaotic.
- **Calm on engagement; resume on return.**
- **Contrast manufactures excitement** — a deliberately calmer Play (Act III) makes the Reveal feel
  huge. Spend restraint to buy impact.
- **Energy ceiling reserved for the Reveal (10), held briefly.** The Floor stays under it.

---

## 8. Sound philosophy

Builds on the existing audio engine (`audioEngine.ts`, `sounds.ts`, Web Audio, master gain/mute,
on/off + volume) and the gesture-gated AudioContext rule (`ARCHITECTURE.md R3`). Today's cues become a
**layered, scene-aware, merchandising-aware soundscape.**

### 8.1 Layers
| Layer | Role |
|---|---|
| **Ambient bed** | Continuous evolving room tone per Act — the *air* of the venue. On the Floor, a warm, lively lounge bed. |
| **Spatial accents** | Light sweeps, distant chimes, the far counter — environmental life. |
| **Merch accents** | Soft, premium cues for rotation: hero rotate, a **winner landing**, a card focus, a countdown threshold. Subtle, offset, never a slot-machine clatter. |
| **Interaction sounds** | Tactile feedback for hover/select/pick; each game its own selection timbre. Weighty, satisfying. |
| **Stingers** | Short authored accents on beats: entering Play, committing an entry, a transition. |
| **The swell** | The reserved Act IV crescendo — the loudest, fullest moment, resolving into Afterglow. |
| **Host voice (VO)** | The Host's realtime voice — most important audio; everything ducks under her. |

### 8.2 Rules
- **VO is sovereign** — bed/accents duck when she speaks; captions mirror her always.
- **Sound tracks energy** — Floor bed is lively but sub-peak; calm Acts sparse; the reveal peaks;
  Afterglow resolves to warm calm (never silence-cliff).
- **Premium & subtle, never a slot machine** — luxury/broadcast sound design; no arcade jingles, coin
  clatter, or aggressive loops (`PRODUCT_DEFINITION.md` audio philosophy).
- **Earned peaks** — the big celebratory sound is spent once, at the win.
- **Merch accents are offset & quiet** — winners/rotation cues are felt, not announced; they must not
  turn the Floor into a noisy machine.
- **Fully optional & gesture-gated** — everything works silently; sound is enhancement, never a
  dependency; respect on/off + volume.
- **Synced to motion** — stingers/accents land on the same frame as their visual beat.

---

## 9. Scene catalog

Rule/data/validation logic referenced is **unchanged**; this is the staging inventory.

### Act I — Arrival (cinematic)
- **S1 · Ignition / Welcome** — *kind:* cinematic. *Focal:* the Host (hero). *Camera:* black →
  establishing wide → settle on Host. *Lighting:* bloom from dark. *Host:* center, full, greeting.
  *Energy:* 3→5. *Sound:* bed fades in + soft arrival stinger. *Engine:* `stage:'lobby'` first paint +
  `greeting`. *Note:* one welcome line; the Floor then comes alive (→ S2).

### Act II — The Floor (merchandising)
- **S2 · The Merchandising Floor** — *kind:* merchandising. *Composition:* Featured Hero + ranked
  rails + showcases (§4). *Camera:* mid, room in depth. *Lighting:* room-lit; hero/active rail in
  light. *Host:* co-lead curator, narrating/recommending. *Energy:* 5→7 sustained, flat-topped.
  *Sound:* lively lounge bed + offset merch accents (rotation, winners). *Engine:* `stage:'lobby'`
  browsing; the merchandising system drives `setActiveGame`/`quick_pick`/etc. *Navigation:* vertical
  scroll + horizontal rails; rotation engine running.

### Act III — Play (cinematic)
- **S3 · The Table** — *kind:* cinematic. *Focal:* the play surface (lit table). *Camera:* pushed in,
  intimate, shallow DOF. *Lighting:* focused pool; room dimmed/receded. *Host:* aside, attentive,
  reacting to picks. *Energy:* 6→7 (calmer than the Floor). *Sound:* tighter bed; per-game tactile
  pick sounds. *Engine:* `stage:'game'`; pickers/`validation`/`quickPick`/`pricing` unchanged. Rules
  revealed contextually; full rules remain available for click/a11y.
- **S3b · Ready** — micro-scene when a selection completes/commits: table "readies," commit stinger,
  Host affirms. *Engine:* `add_entry`/`EntrySummary`.

### Act IV — The Reveal (cinematic)
- **S4 · Stepping Up (Review)** — *Focal:* the entry as "the moment about to happen." *Camera:* push
  toward the reveal. *Lighting:* anticipatory tightening. *Host:* re-emerging MC. *Energy:* 7→8.
  *Engine:* `stage:'entry'` (`EntryReview`) staged as anticipation, not a cart.
- **S5 · The Held Breath (Verifying)** — *Focal:* the moment. *Camera:* held, close. *Lighting:*
  tightest. *Energy:* 8 (suspense). *Sound:* bed swells, holds. *Engine:* `stage:'checkout'`,
  `checkoutStage:'verifying'`; adapter timings unchanged; reads as suspense, not a spinner.
- **S6 · The Win (Confirmed)** — *Focal:* the trophy (ticket reference). *Camera:* rise/bloom, widest
  & brightest. *Lighting:* full crescendo bloom; cool→gold. *Host:* full MC celebration *with* the
  user. *Energy:* 10 (held briefly). *Sound:* the swell + earned peak. *Engine:*
  `checkoutStage:'confirmed'`, `ConfirmationTicket` → trophy reveal; `celebrating`.

### Act V — Afterglow (merchandising re-entry)
- **S7 · The Send-off & Re-merchandise** — *kind:* merchandising. *Focal anchor:* the Host + kept
  trophy, then a freshly arranged Floor. *Camera:* soft settle → floor returns. *Lighting:* warm calm
  → re-lit floor. *Host:* gracious close, adds the win to Winners Showcase, recommends what's next.
  *Energy:* 4→5. *Engine:* post-`confirmed`; graceful path back to S2 with personalization updated.

### Persistent (all scenes)
- **Chrome (Layer 7):** sound control, voice control, captions, responsible-gaming notice — always
  mounted, Ambient tier, humble styling (`ExperienceRoot` already mounts these).

---

## 10. Accessibility & guardrails (system-wide)

- **Reduced motion** — registers 2–3 collapse to crossfades, register 1 holds; camera moves become
  fades preserving continuity; rotation/auto-advance pause; floor stays fully browsable.
- **Voice/click parity** — every Scene and every merchandised attraction is fully reachable and
  operable by click/keyboard with the mic off; the Host's hosting conveyed by captions when silent.
- **Live regions** — winners/countdowns/jackpot updates are announced sanely (not spammed) to
  assistive tech.
- **Performance** — layer stack, parallax, and rotators stay within the GPU/transform budget;
  off-screen rails/rotators pause; heavy beats lazy-mounted; particle density device-scaled.
- **Legibility over theatrics** — focal-light/merchandising staging never drops text/control contrast
  below WCAG AA.
- **Responsive** — Scenes **recompose** for small screens (tighter framing, fewer simultaneous rails,
  Host repositioned within the layer stack) — never a stacked dashboard.
- **Presentation-safe** — no banned words, no real-transaction implication, no guaranteed-winnings
  framing anywhere (`AGENT_PROTOCOL.md`, `MERCHANDISING_SYSTEM §16`).

---

## 11. Relationship to the technical architecture

| Scene-system concept | Engine reality (unchanged) |
|---|---|
| Scene (merchandising/cinematic) | a `stage` (+ `checkoutStage`) value in the Zustand store |
| Camera transition | replaces the `Stage.tsx` crossfade; Framer Motion under one client root |
| Layer stack | replaces flat stacked panels in `ExperienceRoot`/`CasinoLobby` |
| The Floor (S2) | the merchandising system (`MERCHANDISING_SYSTEM.md`) replacing `GameGrid`/`JackpotDisplay` |
| Rotation engine | lightweight client timers driving GPU-friendly UI; off-screen pause |
| The Host across scenes | the existing hostess state machine, re-placed out of the corner `aside` |
| Soundscape | layered use of the existing `audioEngine`/`sounds` registry |
| Energy targets | art-direction guidance for how each `stage` is lit/scored/moved |

The redesign is a **staging, merchandising, and presentation layer** over the existing engine. No
change to data models, validation, the voice trust boundary, the checkout adapter pattern, or any
safety rule.
