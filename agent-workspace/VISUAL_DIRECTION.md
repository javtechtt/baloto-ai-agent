# Visual Direction

> **Status:** Art-direction document (v2). Pre-implementation. Companions:
> `EXPERIENCE_ARCHITECTURE.md` (macro structure), `MERCHANDISING_SYSTEM.md` (the rotating-attraction
> & content engine), `SCENE_SYSTEM.md` (composition/motion/sound). Reference imagery:
> `agent-workspace/references/`.
>
> **What changed in v2:** The visual language must now serve an **entertainment-first merchandising
> floor** (DraftKings-casino energy, Netflix-style rails, rotating showcases, winners, promos) — not
> just a single cinematic show. New sections cover the merchandising visual system, alive cards,
> winners/promo/jackpot treatment, and the premium-vs-clutter balance. The cinematic, lit, premium
> *soul* is unchanged.
>
> **Precedence:** Supersedes the "Visual Direction" of `PRODUCT_DEFINITION.md`. Technical contract
> (Tailwind v4 tokens, perf budget, reduced-motion) unchanged.

---

## 0. Direction statement

**A futuristic VIP lounge, merchandised like a premium streaming lobby and filmed like a broadcast —
alive, rotating, exciting, expensive, and hosted.**

We reject two failure modes equally:
- **The robotic sci-fi dashboard** (the current build): flat `#020617`, neon triad on glass panels,
  KPI tiles, a corner robot-avatar. Reads as a *control panel*, not a place. **Abandoned.**
- **The cluttered low-trust casino** (the DraftKings pitfall, see `references/`): a screaming wall of
  equal-weight gradient tiles, badges on everything, no hierarchy, no air. **Avoided.**

The target is the narrow premium middle: **a floor that is abundant and alive, but curated, ranked,
atmospheric, and trustworthy.** It should read as *the most premium casino lobby you've seen* — close
to DraftKings' structure, but with the restraint, depth, lighting, and hosting of a luxury cinematic
brand.

Litmus test: *"this feels like a futuristic, alive, AI-hosted casino I want to keep exploring"* — a
place and a living floor, not a polished gambling form.

---

## 1. Premium entertainment direction

Enforceable rules for "premium" while merchandising abundantly:

- **Hierarchy is mandatory, always.** Abundance without ranking = clutter. Every screen has one
  dominant element (the hero), then clearly subordinate rails/showcases. The DK lobby's flaw is
  equal-weight everything; ours never is. (§3 visual hierarchy.)
- **Air around abundance.** Generous spacing, breathing room between rails, dark calm negative space
  between lit attractions. Density with air reads premium; density without air reads cheap.
- **Cinematic, not gamey.** Reference luxury streaming UIs, premium live-casino broadcasts, high-end
  title sequences — never arcade cabinets, scratch-cards, or loud promo pages.
- **Material honesty.** Real materials catching real light (smoked glass, brushed metal, velvet,
  polished stone, volumetric haze) over flat translucent rectangles.
- **Money looks like money.** Jackpots and the trophy are hero typography — weighty, golden,
  aspirational. Never a number in a stat tile.
- **Scarcity of sparkle.** Bloom, particles, confetti are *seasoning*, spent at earned moments
  (a win, a featured reveal, a new winner landing). Constant ambient sparkle is the #1 cheap tell.
- **Restrained badging.** Badges (Featured / New / Tonight / Hot) are used **sparingly and
  consistently** — not stamped on every card the way DK does. A badge means something only if most
  cards don't have one.
- **Confidence over explanation.** The Host and the environment teach; we delete instruction panels
  and helper-pill rows.

---

## 2. Casino atmosphere direction

The Venue is a **futuristic VIP lounge / broadcast floor** that is also a **merchandising surface**.

- **Warm dark, lounge-lit, with depth.** Not a black void with neon outlines — pools of warm light,
  graded darkness, a sense of a larger room beyond. The merchandising sits *inside* this room.
- **Depth in planes** (layer stack, `SCENE_SYSTEM §2`): far atmosphere → midground where attractions
  live → near stage → foreground → host. Rails and the hero live in the merchandising midground, lit
  by the room, not floating as flat UI on top of it.
- **Volumetric light & atmosphere** give the room air; light defines space, geometry is secondary.
- **Alive at rest** — even idle, light drifts, haze moves, jackpots tick, a far counter glows. The
  floor is never frozen. (Within perf & reduced-motion budgets.)
- **Per-attraction relighting (recommended).** When a game is featured/focused, the room can wash
  toward its identity color, so moving across the floor feels like moving through rooms of one venue.
- **The merchandising glows from within the room** — a rail of cards reads as illuminated attractions
  on a lounge wall, not as a CSS grid pasted over a background.

---

## 3. Visual hierarchy (the discipline that beats clutter)

The single most important visual rule now that the floor is abundant.

- **Authored eye-path, top to bottom.** Featured Hero first (largest, brightest, most motion) →
  highest-priority rail → secondary rails/showcases → ambient chrome. The user's eye is *led down a
  ranked floor*, never dropped into an equal grid.
- **Hierarchy via light, depth, scale, motion — then size — never borders.** Separate regions with
  focus and lighting, not bordered glass cards. (The DK lobby and the current build both lean on
  boxes; we lean on light.)
- **Within a rail, one card can lead.** The featured/recommended card in a rail is slightly larger /
  brighter / closer. Even rows have a protagonist.
- **Three legibility tiers:** (1) **Hero** — the headline + its key number/action; (2) **Support** —
  the Host, the active rail, live figures; (3) **Ambient** — secondary rails, persistent chrome
  (sound, voice, responsible-gaming). Ambient is present, legible, never competing.
- **Motion obeys hierarchy** — the most important thing may move the most; ambient things move least.
  Equal motion everywhere = chaos (the DK problem in video form).

---

## 4. Lighting design (the primary tool)

- **Motivated, directional light** from sources in the room (overhead lounge light, an attraction's
  glow, the Host's luminance) — not a flat centered radial (the current `body::before` approach).
- **Pools & falloff.** The hero and the active rail sit in light; the rest of the floor falls into
  warm shadow. Contrast creates hierarchy and drama.
- **Light follows attention & rotation.** As the hero rotates or the user scrolls/engages, lighting
  re-stages toward the new focus. Light is how we rank an abundant floor.
- **Liveliness is partly a lighting event** — a new winner landing, the hero rotating, a countdown
  threshold = a soft, brief light accent (not a flash).
- **The win is the lighting climax** (§11). Bloom/glow are soft, photographic, and earned — not the
  hard `shadow-[0_0_Xpx]` neon halos on every element today.

---

## 5. Color & palette

From "neon-on-black sci-fi" / "rainbow tile wall" → "warm cinematic luxe with cool depth + disciplined
identity accents."

- **Base:** deep, *warm* dark with real tonal range (near-black periphery → warmer lifted charcoal/
  aubergine where lit). Temperature and depth, not one flat `#020617` void.
- **Hero accent — gold/champagne:** the signature luxe + reward color (jackpots, the trophy, the win).
  Sparing = precious.
- **Cool accent — a deep jewel tone** (sapphire/teal/violet) for depth, atmosphere, the Host's cool
  luminance. Cool recedes, warm advances — used to build hierarchy.
- **Per-game identity colors**, expressed as **cinematic relighting and card identity** (not rainbow
  gradient bars on every tile): Baloto (signature/marquee), MiLoto (clean/cool/daily), ColorLOTO
  (vivid, multi-hue — its palette is a merchandising asset; let it be the colorful rail).
- **Reserve saturated neon for peaks.** The ambient palette is richer/muted so winners, the hero, and
  the reveal pop. **Saturation tracks energy** (calmer rails = more muted; the reveal = most
  saturated).
- **The merchandising must not become a color riot.** Discipline: a small, consistent palette across
  all cards/rails; identity color used as accent and lighting, not as full-bleed tile gradients.

> Maps to Tailwind v4 tokens in `globals.css`. Current tokens are a starting point but should be
> re-derived into graded, warm-anchored ramps — not flat neon.

### Accessibility
All text/controls/figures keep WCAG AA contrast over any cinematic/merchandising background. Premium is
never illegible; winners tickers and countdowns remain readable.

---

## 6. The merchandising visual system (new)

How rails, cards, hero, and showcases look. (Behavior: `MERCHANDISING_SYSTEM.md`.)

### 6.1 Cards are alive, premium objects — not flat tiles
- **Idle life:** a subtle ambient motion (light drift across the surface, a slow breathing glow on
  live figures). Cards are never dead rectangles.
- **Hover/focus:** lift toward the viewer, gain a light pool, reveal a richer preview/secondary info.
  Tactile and weighted (not a quick CSS scale).
- **Press:** weight + sound; the card feels like a physical object selected.
- **Live data on-card:** countdowns and jackpot ticks update *in place* with motion; badges are rare
  and meaningful.
- **Material:** smoked glass / lit panel with real shadow and a hint of reflection — not the uniform
  `rounded-lg` glass-card rhythm of the current build or the flat thumbnail-grid of DK.

### 6.2 Rails
- **Clear title, lots of air, peeking next card** (signals horizontal browse).
- **Smooth, weighted scroll & auto-advance**; off-screen rails calm/pause.
- **One lead card per rail** can be emphasized (§3).
- **Rails are lit by the room** — they sit in the venue, not on top of it.

### 6.3 Featured Hero
- **Cinematic, full-width-ish headline** with depth, motivated light, the identity color washing the
  zone, one bold action, and a live hook. **One** hero — never a 4-up equal banner wall (the DK
  carousel pitfall). Transitions between hero items are staged reveals, not slide-swaps.

### 6.4 Winners Showcase
- **Elegant, broadcast-style stream/ticker** — a tasteful luminous entry slides in with a soft light
  accent, not arcade coins. Masked handles, COP figure as the emphasis, relative time muted. Premium
  social proof, never spammy. (Compliance: `MERCHANDISING_SYSTEM §7`.)

### 6.5 Promotions
- **Animated editorial banners** with cinematic motion and restraint; one clear action; on-palette;
  no fake-bonus loudness (`MERCHANDISING_SYSTEM §8`).

### 6.6 Jackpots
- **Hero, weighty, ticking money typography** (§7) — featured and alive, fused with countdowns where
  apt. Never a KPI tile row.

---

## 7. Typography & type as set-dressing

- **Two voices:** a characterful premium **display** face (hero, jackpots, game names, the win) and a
  clean **humanist sans** for rails titles, support text, captions, controls. (Today: system Arial —
  flat.)
- **Type is lit and staged**, part of the scene; hero/number type can catch light and animate in.
- **Ruthless scale/weight hierarchy** — one dominant line per zone; no stacked uppercase-label +
  headline + paragraph + pill-row blocks.
- **Numbers are characters** — jackpots, winner figures, countdowns, the ticket reference get bespoke
  weighty treatment; they are emotional, not just informational.
- **Restraint with all-caps tracking** — the current `uppercase tracking-[0.28em]` everywhere is a
  sci-fi-HUD tic and also a merchandising-clutter tic; use rarely.

---

## 8. The Host — visual treatment

A *character lit in the room* and the floor's on-screen curator/MC. (Role: `EXPERIENCE_ARCHITECTURE
§6`.)

- **Composited into the scene, lit by the room** — never a `fixed` glass widget or neon-framed avatar.
  The corner robot-avatar with glowing eyes + waveform (`Hostess.tsx` fallback) is the look we leave
  behind.
- **Elegant, premium, human-warm** — luminous and futuristic but reading as a *hostess*, with
  game-show charisma when she presents and concierge calm when she guides.
- **Lit to express state** — warm/forward greeting & presenting; cool/attentive listening; radiant at
  the celebration; gently dimmed-steady when cautioning. Lighting carries emotion more than gimmicky
  shape animation.
- **She coexists with the merchandising** — when she presents the hero or a pick, light links her to
  it (a gesture, a glance, the zone warming); she visually *curates* the floor.
- **Captions = elegant lower-third broadcast subtitles**, premium and legible (full understanding with
  sound off). Not a chat log.
- **Reduced-motion safe** — calm lit poses + crossfades; still present, still premium.

---

## 9. Environmental & merchandising motion (visual texture)

(Motion *system*: `SCENE_SYSTEM §6`. Here: the look/feel of motion.)

- **Heavy, smooth, confident** — cinematic dolly / luxury-door easing; never snappy/springy/"appy."
- **Layered parallax = depth** across background/midground/stage/foreground/host.
- **The floor is never frozen** — a constant low-amplitude life under everything; sharp motion is
  reserved for accents (rotation, a winner, a press).
- **Motion obeys hierarchy and serves focus** (§3) — it guides the eye and signals liveliness; it
  never competes everywhere at equal intensity (the DK-in-motion failure).
- **Staggered, not synchronized** — the offset cadences of the rotation engine read as a *living,
  programmed venue* rather than a pulsing screensaver.

---

## 10. Game presentation philosophy (visual)

Games are **attractions, showcases, and play-tables** — never catalog tiles or forms.

- **As a rail card:** alive, lit, identity-colored, with a live hook and rare earned badge — a premium
  object, not the DK flat thumbnail with stamped "EXCLUSIVE."
- **As the Featured Hero:** a staged cinematic showcase (identity light, Host presenting, jackpot
  looming, one action).
- **In play (Act III):** a **lit table** under a focused pool — picks are physical, satisfying objects
  (balls, chips, color stones) responding with weight, light, and sound. The room dims and leans in.
  (Pickers/validation logic unchanged; presentation becomes tactile.)
- **Distinct sensory identity per game** so a 3-game floor still feels varied (color of light, sound of
  selection, table dressing). ColorLOTO's 6 colors are an explicit visual asset.
- **Rules revealed, not panel-dumped** — surfaced by the Host / inline at the table; full rules remain
  available for click/a11y.
- **Progress is felt** — the table fills and light responds as picks complete; completion feels
  *ready*.

---

## 11. Confirmation celebration philosophy (visual)

The visual climax; full budget spent here. (Architecture: `EXPERIENCE_ARCHITECTURE §10`; choreography:
`SCENE_SYSTEM`.)

- **The whole room wins, not a card** — light blooms through the venue, palette warms cool→gold,
  atmosphere lifts, the Host radiates.
- **Build → held beat → bloom** — verification reads as anticipatory tightening (not a spinner); a
  held beat; then the bloom.
- **The ticket is a trophy** — `BLT-XXXX-XXXX` presented as a lit, weighty, engraved object *unveiled*,
  the keepsake of the night.
- **Earned sparkle** — the one place generous gold particles/bloom are spent; tasteful, never arcade
  confetti.
- **Then warmth & re-merchandise** — resolve to Afterglow, the Host adds the win to the Winners
  Showcase, and guides back to a freshly arranged floor. Never a bare "transaction complete."
- **Compliance at the peak** — no guaranteed-winnings language/imagery, responsible-gaming present, no
  banned words.

---

## 12. What we abandon — and what we must NOT over-correct into

| Abandon (dashboard tell) | Replace with | Avoid over-correcting into (DK clutter tell) |
|---|---|---|
| Flat `#020617` + centered vignette | Graded warm dark, motivated pooled light | A neon-rainbow tile wall |
| Neon triad on everything | Gold hero accent + cool jewel depth; identity as light | Every card a different loud gradient |
| Glass `Panel`/`GlowCard` grid | Lit, atmospheric merchandising surfaces with depth | Flat thumbnail grid with no air |
| Hard `shadow-[0_0_Xpx]` neon halos | Soft, earned, photographic bloom | Glow on everything |
| Borders to separate regions | Separation by light, depth, focus | Boxed cards everywhere |
| `uppercase tracking-[0.28em]` everywhere | A real type system, used with restraint | Shouty all-caps labels on every module |
| Eyes-+-waveform robot avatar | Lit, present, premium Host curator | A mascot that's always on-screen yelling |
| Letter-token game cards (`B/M/C`) | Games as staged attractions & lit tables | Stamped "EXCLUSIVE/NEW" on every tile |
| KPI jackpot tiles | Alive, featured, ticking money | Numbers flashing everywhere |
| Static "everything at once" | Curated rotation & hierarchy | Everything moving at once |

---

## 13. Guardrails the visual direction must respect

- **Performance** — GPU transforms only, device-scaled particles, lazy-mount/off-screen-pause heavy
  effects and rails (`ARCHITECTURE.md R8`). 60fps on mid-range mobile.
- **Reduced motion** — every effect has a calm, still-but-premium fallback; rotation pauses.
- **Accessibility** — focal-light/merchandising theatrics never drop text/control contrast below WCAG
  AA; live regions (winners/countdowns) announced sanely; full click/keyboard parity with voice off.
- **Responsive** — the floor **recomposes** for mobile (tighter framing, fewer simultaneous rails,
  Host repositioned) rather than collapsing into a stacked dashboard.
- **Presentation-safe** — visual realism never implies real payments/ticketing; no banned words; no
  guaranteed-winnings imagery (`AGENT_PROTOCOL.md`, `MERCHANDISING_SYSTEM §16`).
