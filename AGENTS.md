<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Experience design direction (v2) — read before building UI

The product is an **AI-hosted, entertainment-first casino merchandising platform** (DraftKings-style
rails + Netflix-style attraction lobby, made premium, cinematic, and hosted) — **not a dashboard**.
Before designing or implementing any UI, layout, lobby, hostess, or game presentation, read these
**authoritative direction docs** in `agent-workspace/`:

- [agent-workspace/EXPERIENCE_ARCHITECTURE.md](agent-workspace/EXPERIENCE_ARCHITECTURE.md) — macro
  structure: the five-Act arc, the living merchandising Floor, host role, engagement loops, pacing.
- [agent-workspace/MERCHANDISING_SYSTEM.md](agent-workspace/MERCHANDISING_SYSTEM.md) — **the heart of
  v2:** rotating attractions, content rails, winners showcase, promotions, jackpots, host-driven
  discovery, personalization. **Read §2 first** — how to merchandise a **3-game** catalog without
  faking inventory.
- [agent-workspace/VISUAL_DIRECTION.md](agent-workspace/VISUAL_DIRECTION.md) — art direction:
  lighting, palette, materials, the merchandising visual system, the Host's look, celebration.
- [agent-workspace/SCENE_SYSTEM.md](agent-workspace/SCENE_SYSTEM.md) — composition, layer stack,
  scene catalog, motion, and sound systems.
- [agent-workspace/references/](agent-workspace/references/) — reference imagery (DraftKings, Zynga)
  and what to adopt vs. avoid.

**Precedence:** these four docs govern experiential **layout, composition, merchandising, and feel**,
and supersede the layout/visual guidance in `agent-workspace/PRODUCT_DEFINITION.md` and
`agent-workspace/ARCHITECTURE.md §3`. The **technical contract is unchanged** — `ARCHITECTURE.md`
still governs the stack, store-as-source-of-truth, the voice trust boundary, the checkout adapter
pattern, and all safety rules (no banned words, presentation-safe, no real payments/PII, responsible
gaming, reduced-motion, click/voice parity).
