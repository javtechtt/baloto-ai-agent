# V1 Test Report - 2026-05-20

## Commands
- `npm run lint` passed.
- `npm run build` passed.
- `npm run build` includes `scripts/check-content.mjs` before `next build`.

## Safety checks
- Restricted UI wording scan over `src/components/**` returned no matches.
- Static client bundle scan over `.next/static/**` for `OPENAI_API_KEY` and `NEXT_PUBLIC_OPENAI` returned no matches.
- Source scan shows `OPENAI_API_KEY` only in `src/lib/config/env.ts`.
- Source scan for external payment processors and card-data labels returned no real processing path.
- Network calls in source are limited to:
  - server route: `https://api.openai.com/v1/realtime/client_secrets`
  - browser WebRTC setup: `https://api.openai.com/v1/realtime/calls`
  - browser session route: `/api/realtime/session`
  - optional public hostess Lottie asset fetches

## Acceptance verification
- Lobby: implemented at `/` with cinematic background, particle field, jackpot display, game cards, and persistent hostess.
- Games: Baloto, Revancha add-on, MiLoto, and ColorLOTO implemented with centralized validation in `src/lib/games/validation.ts`.
- Quick-pick: implemented in `src/lib/games/quickPick.ts` and wired to UI and voice tools.
- Pricing and jackpots: values live in `src/data/pricing.ts` and `src/data/jackpots.ts`; components format via COP utilities.
- Hostess: idle, listening, speaking, celebrating, cautioning, greeting/thinking states wired through the store; Lottie loader falls back to CSS/Framer Motion.
- Voice: server mints ephemeral Realtime client secrets for `gpt-realtime-2`; client uses WebRTC `/v1/realtime/calls`; voice logic is under `src/lib/voice/`.
- Checkout: review, payment method tiles, animated verification, ticket-style confirmation, and AI celebration are implemented.
- Real payment/ticket submission: no external processor integration, no card data capture, no Baloto API submission.
- Accessibility/responsiveness: keyboard-focus styles, responsive layouts, captions, sound control, and reduced-motion handling are present.

## Residual notes
- Browser microphone behavior requires a user gesture and a valid server-side `OPENAI_API_KEY`.
- Final custom Lottie files can be added under `public/hostess/`; the fallback is active if assets are absent.

# Cinematic Refinement Test Report - 2026-05-20

## Commands
- `npm run lint` passed.
- `npm run build` passed.
- `npm run build` executed `scripts/check-content.mjs` before `next build`.
- Local review server is available at `http://localhost:3001` from an existing Next dev process.

## Voice reliability verification
- Confirmed Realtime voice code remains isolated under `src/lib/voice/`.
- Confirmed server route remains `src/app/api/realtime/session/route.ts`.
- Confirmed Realtime model remains `gpt-realtime-2`.
- Confirmed server route uses `POST https://api.openai.com/v1/realtime/client_secrets`.
- Confirmed browser WebRTC setup uses `POST https://api.openai.com/v1/realtime/calls`.
- Confirmed `OPENAI_API_KEY` is read through the server-only env helper only.
- Added microphone constraints, ICE-gathering wait, queued data-channel sends, connection-state mapping, cleanup on failure, and broader function-call event handling.

## Experience verification
- Hostess fallback now includes stronger silhouette, breathing, eye-light responsiveness, speaking/listening waveform, body glow, and environmental light interaction.
- Environment now includes animated light rays, fog bands, atmospheric particles, floor reflection, cinematic gradients, and heavier depth/vignette layering.
- Stage transitions now use slower cinematic easing, blur-in/out, and longer focus pacing.
- Audio now includes optional restrained ambience through the sound control, plus existing subtle UI cues.
- Reduced-motion behavior remains wired through the store and Framer Motion config.

## Safety checks
- Restricted UI wording scan over `src/components/**` returned no matches.
- Static client bundle scan over `.next/static/**` for `OPENAI_API_KEY` and `NEXT_PUBLIC_OPENAI` returned no matches.
- Source scan shows `OPENAI_API_KEY` only in `src/lib/config/env.ts`.
- Source scan for card-data labels and external payment processors returned no real processing path.

## Residual notes
- Voice still requires microphone permission, a secure browser context, network access to OpenAI, and a valid server-side `OPENAI_API_KEY`.
- Visual verification was covered by build and source inspection in this pass; the in-app browser automation tool was not available in the current tool set.

# Voice-Primary Journey Test Report - 2026-05-20

## Commands
- `npm run lint` passed.
- `npm run build` passed.
- `npm run build` executed `scripts/check-content.mjs` before `next build`.

## Voice command path verified
The full spoken journey is now covered by Realtime tools routed through `src/lib/voice/intentRouter.ts` into shared store actions.

Exact command path verified against tool/action mappings:
- “Show me Baloto” -> `select_game({ gameId: "baloto" })` -> opens game stage.
- “What can I say?” -> `voice_help()` -> returns stage-specific options from `journeyMachine`.
- “Quick pick” -> `quick_pick()` -> fills a valid active-game selection.
- “Choose numbers 3 9 18 27 41 with Superbalota 12” -> `pick_numbers(...)` -> validates and places numbers.
- “Add Revancha” -> `toggle_revancha({ enabled: true })` -> adds Revancha when Baloto is complete.
- “Remove Revancha” -> `toggle_revancha({ enabled: false })`.
- “Add entry” -> `add_entry()` -> commits the completed line.
- “Review entry” -> `review_entry()` -> opens entry review.
- “Remove last entry” -> `remove_entry()` -> removes the latest entry.
- “Open checkout” -> `open_checkout()` -> opens checkout review.
- “Continue” at checkout review -> `confirm_checkout()` -> advances to payment selection.
- “Use card” -> `select_payment_method({ method: "card" })` -> selects card without starting verification.
- “Use Nequi” -> `select_payment_method({ method: "nequi" })`.
- “Use Daviplata” -> `select_payment_method({ method: "daviplata" })`.
- “Use PSE” -> `select_payment_method({ method: "pse" })`.
- “Change payment method” -> `select_payment_method(...)` with the new method.
- “Go back” -> `go_back()` -> returns one journey step.
- “Cancel checkout” -> `cancel_checkout()` -> returns to entry review with entries preserved.
- “Confirm” / “Continue” after a payment method -> `confirm_checkout()` -> starts verification and reaches ticket confirmation.
- “Start over” -> `start_over()` -> returns to the lobby and clears the current selection.

## Payment-stage verification
- Payment selection no longer auto-runs verification.
- Payment method selection is stateful and visually highlighted.
- Verification begins only after `confirm_checkout()` when a method is selected.
- UI text at payment stage now explicitly shows voice commands for card, Nequi, Daviplata, PSE, and confirm.

## Voice help verification
- Lobby help includes game selection and quick-pick examples.
- Game help includes quick pick, number selection, Revancha, add entry, review, and start over.
- Entry review help includes open checkout, remove last entry, add more, back, and start over.
- Payment help includes card, Nequi, Daviplata, PSE, continue, confirm, go back, and cancel checkout.

## Safety checks
- Restricted UI wording scan over `src/components/**` returned no matches.
- Static client bundle scan over `.next/static/**` for `OPENAI_API_KEY` and `NEXT_PUBLIC_OPENAI` returned no matches.
- Source scan shows `OPENAI_API_KEY` only in `src/lib/config/env.ts`.

## Residual notes
- Browser microphone permission still requires the initial user gesture. After permission succeeds, the journey can proceed by voice-only commands through confirmation.

# Premium Visual Transformation Test Report - 2026-05-20

## Commands
- `npm run lint` passed.
- `npm run build` passed.
- `npm run build` executed `scripts/check-content.mjs` before `next build`.

## Scope verification
- Game logic was not changed.
- Voice logic was not changed.
- Checkout logic was not changed.
- Journey state machine was not changed.
- Validation rules were not changed.
- OpenAI Realtime route/client implementation was not changed.

## Visual verification
- Lobby now presents as a cinematic VIP lounge instead of a plain dark dashboard.
- Environment includes layered gradients, moving beams, jackpot wall glow, reflective floor lines, depth vignette, and premium accent lighting.
- Jackpot display now reads as a glowing casino wall with animated energy bars and stronger entrance choreography.
- Game cards now include table-like visual scenes, richer glass panels, per-game accent palettes, stronger hover lighting, and premium CTA feel.
- Hostess fallback now has a more character-like identity with hair/shoulder forms, breathing, eye responsiveness, face light, waveform, stage glow, and celebration halo.
- Checkout verification and confirmation now have stronger cinematic motion and premium ticket styling.
- Global panel and card surfaces now use richer glassmorphism, warm highlights, and deeper shadows.

## Safety checks
- Restricted UI wording scan over `src/components/**` returned no matches.
- Static client bundle scan over `.next/static/**` for `OPENAI_API_KEY` and `NEXT_PUBLIC_OPENAI` returned no matches.

## Residual notes
- No browser screenshot automation was available in the current tool set; validation was performed through source inspection plus successful lint/build.

# Deep Casino Entertainment Redesign Test Report - 2026-05-20

## Commands
- `npm run lint` passed.
- `npm run build` passed.
- `npm run build` executed `scripts/check-content.mjs` before `next build`.

## Visual changes made
- Added a casino merchandising lobby with:
  - rotating featured attraction
  - category rail
  - animated winners showcase strip
  - promotions carousel
  - jackpot wall
  - game discovery grid
  - AI Host Recommendations section
- Added casino visual motifs:
  - floating chips
  - cards
  - lottery balls
  - glowing jackpot energy
  - casino floor reflection lines
  - red/gold/purple/cyan lighting
- Upgraded typography hierarchy and CTAs for a more entertainment-led presentation.
- Reworked cards into poster/game-tile surfaces with badges, table-like artwork, richer hover states, and stronger glow.
- Updated number selection to feel more like animated lottery balls.
- Added scene/status panels to the game-building view so it feels like a staged journey step.

## AI host character rebuild
- Rebuilt the fallback host into a stylized human-like casino hostess using CSS and Framer Motion layers.
- The host now includes:
  - head and face
  - eyes
  - eyebrows
  - animated mouth
  - styled hair silhouette
  - neck
  - upper body/torso
  - luxury outfit cues
  - stage lighting
  - breathing and head/body movement
  - listening pulse
  - speaking mouth/waveform movement
  - caution expression color shift
  - celebration halo particles
- The host is larger and more visually central, mounted on a stage-like panel with environmental glow.

## Motion systems added
- Featured attraction auto-rotates between game attractions.
- Promotions animate with subtle gradient movement.
- Winners strip scrolls horizontally.
- Jackpot wall cards use entrance motion and animated energy bars.
- Floating chips/cards/balls drift in the ambient layer.
- Game cards use stronger hover lift, glow, and poster-scene depth.
- Verification uses rotating rings and a pulsing central orb.
- Confirmation uses ticket entrance and celebration glow.

## Voice journey retested
The visual changes preserved the existing voice journey mapping:
- “Show me Baloto” -> game selection.
- “What can I say?” -> stage-specific help.
- “Quick pick” -> valid selection generation.
- “Add entry” -> entry commit.
- “Review entry” -> review scene.
- “Open checkout” -> checkout scene.
- “Continue” -> payment method scene.
- “Use card” / “Use Nequi” / “Use Daviplata” / “Use PSE” -> payment selection.
- “Confirm” -> verification and confirmation.
- “Start over” -> lobby reset path.

## Safety checks
- Restricted UI wording scan over `src/components/**` returned no matches.
- Static client bundle scan over `.next/static/**` for `OPENAI_API_KEY` and `NEXT_PUBLIC_OPENAI` returned no matches.
- Source scan shows `OPENAI_API_KEY` only in `src/lib/config/env.ts`.

## Remaining visual limitations
- The hostess is a CSS/Framer Motion illustration rather than a custom illustrated Lottie or production character asset.
- Browser screenshot automation was not available in the current tool set, so visual QA was performed by source inspection plus successful lint/build.

# Realistic Premium Entertainment Direction Test Report - 2026-05-20

## Commands
- `npm run lint` passed.
- `npm run build` passed.
- `npm run build` executed `scripts/check-content.mjs` before `next build`.
- Local review server is available at `http://localhost:3001` from an existing Next dev process.

## Visual changes made
- Removed the remaining cold futuristic presentation language from component styling.
- Replaced the ambient scene with a warmer casino-lounge environment:
  - velvet-red venue depth
  - amber stage spotlights
  - subtle curtain-like side panels
  - polished floor reflections
  - realistic haze and vignette
- Warmed shared UI surfaces:
  - lobby hero
  - featured attraction
  - game cards
  - jackpot wall
  - host recommendations
  - game build panels
  - entry review
  - checkout review
  - payment selection
  - verification
  - confirmation ticket
- Removed remaining `cyan`, `fuchsia`, `purple`, `holographic`, `cyber`, and `sci-fi` styling references from `src/components`.

## AI host character rebuild
- Rebuilt the fallback host into a realistic 3D-style CSS/Framer Motion casino hostess illusion.
- The host now includes:
  - sculpted face shape
  - styled dark hair volume
  - eyebrows
  - expressive eyes
  - natural blinking
  - nose highlight
  - animated mouth
  - neck
  - shoulders and upper torso
  - premium red/black/gold outfit cues
  - Baloto blue accent in the wardrobe
- Hostess motion now includes:
  - breathing
  - posture shift
  - head movement
  - speaking mouth animation
  - listening waveform
  - celebration particles
  - caution color shift
- The hostess is integrated into a stage/podium treatment instead of a floating assistant card.

## Motion systems verified
- Ambient lighting still moves slowly with reduced-motion support.
- Hostess idle, listening, speaking, caution, and celebration state animations remain wired to the store state.
- Featured attraction rotation remains active.
- Jackpot movement, winner strip movement, game-card hover, verification rings, and confirmation entrance remain intact.

## Voice journey re-tested
The visual-only pass did not change voice, checkout, journey, validation, or Realtime files. Existing voice route/action mappings were rechecked by source inspection:
- "Show me Baloto" -> game selection.
- "What can I say?" -> stage-specific help.
- "Quick pick" -> valid selection generation.
- "Add entry" -> entry commit.
- "Review entry" -> review scene.
- "Open checkout" -> checkout scene.
- "Continue" -> payment method scene.
- "Use card" / "Use Nequi" / "Use Daviplata" / "Use PSE" -> payment selection.
- "Confirm" -> verification and confirmation.
- "Start over" -> lobby reset path.

## Safety checks
- Restricted UI wording scan over `src/components/**` returned no matches.
- Static client bundle scan over `.next/static/**` for `OPENAI_API_KEY` and `NEXT_PUBLIC_OPENAI` returned no matches.
- Source scan shows `OPENAI_API_KEY` only in `src/lib/config/env.ts`.
- Source scan for payment processors, card-data fields, and ticket-submission paths returned no matches.

## Remaining visual limitations
- No React Three Fiber dependency or real 3D model asset is present in the project, so the realistic hostess is implemented as a layered CSS/Framer Motion 3D-rendered illusion.
- Live microphone testing was not performed in this tool session; the voice system was preserved and verified by source inspection plus successful lint/build.
- Browser screenshot automation was not available in the current tool set, so final visual QA was performed by source inspection and build validation.

# Integrated 3D Avatar System Test Report - 2026-05-20

## Commands
- `npm run lint` passed.
- `npm run build` passed.
- `npm run build` executed `scripts/check-content.mjs` before `next build`.
- Local runtime smoke check: `Invoke-WebRequest http://127.0.0.1:3001` returned HTTP 200.

## 3D avatar approach used
- Integrated a React Three Fiber + Three.js avatar system.
- Avatar source uses a Ready Player Me GLB URL loaded through Drei `useGLTF`.
- The avatar is rendered inside a transparent Three canvas with:
  - scene spotlights
  - rim lighting
  - contact shadows
  - a Baloto blue/yellow stage podium
  - 3D lottery-ball set dressing
- The old CSS/Lottie host implementation is no longer used.

## Dependencies changed
- Added:
  - `three`
  - `@react-three/fiber`
  - `@react-three/drei`
  - `@types/three`
- Removed:
  - `lottie-react`

## Avatar code locations
- 3D avatar system: `src/components/avatar/AvatarHost3D.tsx`
- Host wrapper: `src/components/hostess/Hostess.tsx`
- Physical stage/podium integration: `src/components/hostess/HostessStage.tsx`

## Avatar state mapping
- `idle`: natural breathing, subtle posture/head movement, warm stage lighting.
- `greeting`, `guiding`, `speaking`: mouth/jaw morph movement when available, stronger key light, small head movement.
- `listening`, `thinking`: attention posture, listening light color, raised brow morph when available.
- `celebrating`: stronger gold light, smile morphs when available, body lift, arm lift when rig bones are present, celebration motion.
- `cautioning`: warmer caution light, reduced smile, slight head/body caution posture.

## Visual systems redesigned
- Replaced the fixed host card with a physical right-side avatar stage and podium.
- Rebuilt the lobby hero around the avatar stage with right-side space reserved for the 3D host.
- Replaced the sidebar concierge panel with a Baloto blue/yellow voice runway.
- Reworked the environment from warm dark lounge into a more Baloto-branded entertainment floor:
  - blue/yellow dominant lighting
  - animated lottery-ball field
  - brighter jackpot atmosphere
  - featured attraction in brand colors
  - more playful game-show energy
- Updated shared CTAs and game surfaces toward Baloto blue/yellow rather than red/dark lounge styling.

## Functionality retested
- Voice code was not changed and remains under `src/lib/voice/`.
- Realtime session route was not changed and remains at `src/app/api/realtime/session/route.ts`.
- Journey state machine and voice intent router were not changed.
- Checkout flow was not changed.
- Game validation and pricing/jackpot config were not changed.
- Existing voice journey mapping remains intact by source inspection:
  - "Show me Baloto" -> game selection.
  - "What can I say?" -> stage-specific help.
  - "Quick pick" -> valid selection generation.
  - "Add entry" -> entry commit.
  - "Review entry" -> review scene.
  - "Open checkout" -> checkout scene.
  - "Continue" -> payment method scene.
  - "Use card" / "Use Nequi" / "Use Daviplata" / "Use PSE" -> payment selection.
  - "Confirm" -> verification and confirmation.
  - "Start over" -> lobby reset path.

## Safety checks
- Restricted UI wording scan over `src/components/**` returned no matches.
- Static client bundle scan over `.next/static/**` for `OPENAI_API_KEY` and `NEXT_PUBLIC_OPENAI` returned no matches.
- Source scan shows `OPENAI_API_KEY` only in `src/lib/config/env.ts`.
- Source scan for payment processors, card-data fields, and ticket-submission paths returned no matches.
- Scan confirmed no `lottie`, old hostess animation asset paths, or `HostessFallback` references remain under `src`.

## Remaining limitations
- The app depends on the Ready Player Me GLB URL being reachable by the browser at runtime.
- No custom owned avatar model file was added under `public/`; the current implementation uses the hosted GLB avatar approach.
- Live microphone testing was not performed in this tool session; voice preservation was verified through unchanged source paths, mapping inspection, lint, and production build.
- The in-app browser automation runtime was not exposed in this session, so final visual QA used source inspection, production build, and local HTTP 200 runtime smoke check rather than a screenshot.

# Local Avatar Asset Fallback Test Report - 2026-05-20

## Commands
- `npm run lint` passed.
- `npm run build` passed.
- `npm run build` executed `scripts/check-content.mjs` before `next build`.
- Local runtime smoke check: `Invoke-WebRequest http://127.0.0.1:3001` returned HTTP 200 with no local GLB present.

## Avatar loading change
- Avatar loading is now local-first.
- Default avatar model path is `/avatar/hostess.glb`.
- Runtime no longer depends on the remote Ready Player Me URL.
- `AvatarHost3D.tsx` reads from config first via `NEXT_PUBLIC_AVATAR_MODEL_PATH`, then falls back to `/avatar/hostess.glb`.
- `useGLTF` is mounted only after the asset path passes a lightweight availability check.
- `useGLTF.preload` for the avatar was removed so a missing local file does not trigger an early failing fetch.

## Local asset location
- Created `public/avatar/`.
- Place the production model at:
  - `public/avatar/hostess.glb`
- Public runtime path:
  - `/avatar/hostess.glb`
- Config option added to `.env.example`:
  - `NEXT_PUBLIC_AVATAR_MODEL_PATH=/avatar/hostess.glb`

## Failure behavior
- If the configured model fails, the loader tries `/avatar/hostess.glb`.
- If the local model is missing or fails, the app renders a branded avatar-stage fallback instead of crashing.
- The fallback avoids technical user-facing errors and keeps voice guidance, game selection, and checkout usable.
- A canvas error boundary catches model/render errors and switches to the same branded fallback.

## Functionality retested
- Voice code was not changed and remains under `src/lib/voice/`.
- Realtime session route was not changed.
- Checkout flow was not changed.
- Game validation was not changed.
- Local HTTP route smoke check passed.

## Safety checks
- Restricted UI wording scan over `src/components/**` returned no matches.
- Static client bundle scan over `.next/static/**` for `OPENAI_API_KEY` and `NEXT_PUBLIC_OPENAI` returned no matches.
- Source scan shows `OPENAI_API_KEY` only in `src/lib/config/env.ts`.
- Source scan for payment processors, card-data fields, and ticket-submission paths returned no matches.
- Source scan found no remote Ready Player Me URL, old avatar ID, or direct hosted avatar dependency under `src`.

# Gamified Arena and Character Realism Overhaul Test Report - 2026-05-20

## Commands
- `npm run lint` passed.
- `npm run build` passed.
- `npm run build` executed `scripts/check-content.mjs` before `next build`.
- Local runtime smoke check: `Invoke-WebRequest http://127.0.0.1:3001` returned HTTP 200.

## Visual system changes
- Added `src/components/lobby/LotteryArena.tsx` as a high-motion first-screen attraction:
  - orbiting lottery balls
  - central jackpot chamber
  - animated prize counter
  - Baloto blue/yellow stage lighting
  - quick-pick and game-entry CTAs
- Reworked the lobby around the arena and avatar stage:
  - more game-show language
  - less reliance on stacked panels
  - more right-side stage space for the host
  - Baloto blue/yellow dominant palette
- Rebuilt `JackpotDisplay` as a horizontal prize belt with animated lottery balls and energy bars.
- Rebuilt checkout verification as a staged draw chamber with animated balls and a pulsing center draw.
- Rebuilt confirmation as a celebration ticket reveal with burst particles and stronger jackpot lighting.

## Agent character system changes
- The preferred production path remains a local GLB model:
  - `public/avatar/hostess.glb`
  - runtime path `/avatar/hostess.glb`
  - configurable via `NEXT_PUBLIC_AVATAR_MODEL_PATH`
- The no-GLB fallback is no longer a flat card.
- The fallback now renders a local React Three Fiber human-presenter scene with:
  - face/head volume
  - eyes and eyelids
  - blinking
  - mouth movement
  - hair volume
  - neck/shoulders/body
  - arms
  - premium outfit colors
  - skin-tone material and lighting
  - natural breathing
  - idle head/body motion
  - listening posture
  - speaking mouth motion
  - caution posture
  - celebration motion
- The implementation lives in `src/components/avatar/AvatarHost3D.tsx`.

## Technology used
- `three`
- `@react-three/fiber`
- `@react-three/drei`
- Local GLB loading via Drei `useGLTF` when `public/avatar/hostess.glb` exists.
- Local procedural Three.js presenter fallback when the GLB is unavailable or fails.

## Animation systems added
- Orbiting lottery-ball arena.
- Rotating jackpot chamber.
- Prize counter pulse.
- Jackpot belt item entrance and energy-bar motion.
- Checkout draw-chamber orbital motion.
- Confirmation burst particles.
- Avatar fallback state animation mapped to `hostessState`.

## Functionality retested
- Voice code was not changed and remains under `src/lib/voice/`.
- Realtime session route was not changed.
- Journey state machine and voice intent router were not changed.
- Checkout flow logic was not changed.
- Payment method selection logic was not changed.
- Game validation was not changed.
- Pricing and jackpot config were not changed.
- Local HTTP route smoke check passed.
- Existing voice journey mapping remains intact by source inspection:
  - "Show me Baloto" -> game selection.
  - "What can I say?" -> stage-specific help.
  - "Quick pick" -> valid selection generation.
  - "Add entry" -> entry commit.
  - "Review entry" -> review scene.
  - "Open checkout" -> checkout scene.
  - "Continue" -> payment method scene.
  - "Use card" / "Use Nequi" / "Use Daviplata" / "Use PSE" -> payment selection.
  - "Confirm" -> verification and confirmation.
  - "Start over" -> lobby reset path.

## Safety checks
- Restricted UI wording scan over `src/components/**` returned no matches.
- Static client bundle scan over `.next/static/**` for `OPENAI_API_KEY` and `NEXT_PUBLIC_OPENAI` returned no matches.
- Source scan shows `OPENAI_API_KEY` only in `src/lib/config/env.ts`.
- Source scan for payment processors, card-data fields, and ticket-submission paths returned no matches.
- Source scan found no remote Ready Player Me URL or old avatar ID under `src`.

## Remaining limitations
- A truly realistic human casino hostess requires the production `public/avatar/hostess.glb` file.
- The current no-GLB fallback is an animated local Three.js human-presenter stand-in, not a photoreal scanned or artist-made character model.
- The remote model download could not be completed because `models.readyplayer.me` could not resolve from this environment, even with network approval.
- Live microphone testing was not performed in this tool session; voice preservation was verified by unchanged source paths, route/build checks, and source mapping inspection.

# Local Hostess GLB Activation Test Report - 2026-05-20

## Commands
- `npm run lint` passed.
- `npm run build` passed.
- `npm run build` executed `scripts/check-content.mjs` before `next build`.
- Local route smoke check: `Invoke-WebRequest http://127.0.0.1:3001` returned HTTP 200.

## Local avatar asset verification
- Local file exists at `public/avatar/hostess.glb`.
- File size: `4697736` bytes.
- GLB header check passed:
  - magic: `glTF`
  - version: `2`
  - declared length matches actual file length
- Local static route check passed:
  - URL: `http://127.0.0.1:3001/avatar/hostess.glb`
  - status: HTTP 200
  - content type: `model/gltf-binary`
  - bytes: `4697736`

## Avatar runtime behavior
- `AvatarHost3D.tsx` loads from `NEXT_PUBLIC_AVATAR_MODEL_PATH` first.
- Default/fallback model path remains `/avatar/hostess.glb`.
- Runtime marker updated to `data-avatar-system="local-glb-r3f"`.
- No remote Ready Player Me URL is used by the React Three Fiber canvas.
- If the configured model fails, the runtime falls back to `/avatar/hostess.glb`.
- If the local model fails, the local Three.js presenter fallback renders instead of crashing the app.

## State mapping
- `idle`: breathing, subtle posture/head movement.
- `listening` / `thinking`: attention posture, stronger rim-light response.
- `speaking` / `guiding` / `greeting`: mouth/jaw morph targets when present, head movement, stronger key light.
- `cautioning`: caution color and posture.
- `celebrating`: smile/gesture/light response when rig/morph targets are present.

## Safety checks
- Restricted UI wording scan over `src/components/**` returned no matches.
- Static client bundle scan over `.next/static/**` for `OPENAI_API_KEY` and `NEXT_PUBLIC_OPENAI` returned no matches.
- Source scan found no remote Ready Player Me URL, old avatar ID, or hosted avatar dependency under `src`.

## Functional preservation
- Voice code was not changed.
- Checkout code was not changed.
- Payment selection by voice was not changed.
- Game validation was not changed.
- Pricing/jackpot config was not changed.

# One-Screen Voice-Only Experience Test Report - 2026-05-20

## Commands
- `npm run lint` passed.
- `npm run build` passed.
- `npm run build` executed `scripts/check-content.mjs` before `next build`.
- Local route smoke check: `Invoke-WebRequest http://127.0.0.1:3001` returned HTTP 200.
- Local avatar route smoke check: `Invoke-WebRequest http://127.0.0.1:3001/avatar/hostess.glb` returned HTTP 200, `model/gltf-binary`, `4697736` bytes.

## One-screen layout verification
- `ExperienceRoot` no longer renders the old scrollable lobby, game, entry, and checkout page components.
- The active foreground now renders through `src/components/system/OneScreenExperience.tsx`.
- `OneScreenExperience` is fixed to the viewport with `h-[100svh]`, `w-screen`, and `overflow-hidden`.
- `src/app/globals.css` now sets `html` and `body` to full height with hidden overflow.
- Journey states render as scene transitions inside the same viewport:
  - lobby/game attraction scene
  - pick-building number chamber
  - entry review status scene
  - checkout/payment/verification/confirmation scene

## Voice-only journey verification
- Manual game grids, payment buttons, checkout forms, and sound sliders are no longer rendered in the primary experience.
- The only remaining required click target is the browser microphone permission affordance: `Enable microphone`.
- After the voice channel connects, that control becomes a passive `Voice live` status indicator.
- Existing voice intent mapping remains intact by source inspection:
  - "Show me Baloto" / "Show MiLoto" / "Show ColorLOTO" selects the game.
  - "What can I say?" returns stage-specific help.
  - "Quick pick" generates a valid line.
  - Spoken numbers and ColorLOTO pairs update the active line.
  - "Add entry" commits the current line.
  - "Review entry" opens review.
  - "Open checkout" opens checkout.
  - "Continue" advances to payment method selection.
  - "Use card" / "Use PSE" / "Use Nequi" / "Use Daviplata" selects payment.
  - "Confirm" starts verification and ticket reference creation.
  - "Go back", "cancel", and "start over" remain routed through the journey store.

## Avatar system verification
- The primary avatar model path is local-first through `NEXT_PUBLIC_AVATAR_MODEL_PATH`, defaulting to `/avatar/hostess.glb`.
- The app no longer depends on a remote Ready Player Me URL in the React Three Fiber canvas.
- `AvatarHost3D.tsx` now plays a preferred idle/breath/stand animation when the GLB contains one.
- If no suitable clip is available, procedural animation applies:
  - breathing root motion
  - head/neck/spine motion
  - shoulder/upper-arm/forearm/hand posing
  - speaking/listening/celebration/caution state responses
- The avatar canvas and camera were reframed so the hostess is higher and more visible from head through upper body/hands where the model provides those parts.
- The existing branded Three.js fallback still renders if the local GLB cannot be loaded, so voice and checkout remain usable.

## Safety checks
- Static client bundle scan over `.next/static/**` for `OPENAI_API_KEY`, `NEXT_PUBLIC_OPENAI`, `models.readyplayer.me`, and the old remote avatar ID returned no matches.
- Source scan over `src` for restricted user-facing wording returned no matches.
- Source scan confirmed no new real payment processor or ticket-submission integration was added.
- `assertPresentationSafe` remains in the checkout orchestrator path.

## Remaining limitations
- Live microphone and spoken command testing still requires a browser session with microphone permission and valid server-side OpenAI credentials.
- Avatar realism depends on the supplied `public/avatar/hostess.glb` rig, mesh, morph targets, and animation clips. The code now prevents a static T-pose visually where possible, but exact bone orientation quality depends on that asset.

# Custom Hostess Animation and Voice-Sync Test Report - 2026-05-20

## Commands
- `npm run lint` passed.
- `npm run build` passed.
- `npm run build` executed `scripts/check-content.mjs` before `next build`.
- Existing local dev route smoke check: `Invoke-WebRequest http://127.0.0.1:3000` returned HTTP 200.
- Local avatar route smoke check: `Invoke-WebRequest http://127.0.0.1:3000/avatar/hostess.glb` returned HTTP 200, `model/gltf-binary`, `4697736` bytes.

## Animation system changes
- Removed default GLB animation autoplay from `AvatarHost3D.tsx`.
- The avatar is now driven by a custom hostess state layer rather than the first imported GLB clip.
- State mapping now includes:
  - `idle`: breathing, posture sway, blink/micro head motion.
  - `greeting`: warm presenter posture and opening-speech mouth behavior.
  - `listening`: attentive lean-in and head tilt.
  - `speaking`: mouth/jaw/viseme morphs, subtle head movement, presenter energy.
  - `guiding`: confident arm/upper-body gesture posture.
  - `celebrating`: brighter smile/lighting and restrained celebration motion.
  - `cautioning`: calmer posture, reduced gesture, caution lighting.

## Mouth and voice sync
- Added `voiceOutputLevel` to `useExperienceStore`.
- Realtime transcript/audio output events now update `voiceOutputLevel`.
- `RealtimeVoiceClient` now creates a lightweight output audio meter from the remote OpenAI audio stream and feeds `voiceOutputLevel`.
- `AvatarHost3D.tsx` maps speech level to:
  - common mouth morph targets such as `mouthOpen` and `jawOpen`
  - normalized viseme morph names such as `viseme_aa`, `viseme_oh`, and `viseme_ou`
  - jaw/lower-mouth bones when available
  - a restrained procedural speech rhythm fallback if no live level is available
- Mouth movement is gated to `greeting` and `speaking`; listening and idle states drive the mouth back closed.

## First-spoken greeting
- `VoiceControl` now sends a one-time `response.create` after `connection.live`.
- The instructed greeting is:
  - "Welcome to Baloto. I will guide the experience by voice. You can say: show Baloto, quick pick, review my entry, or open checkout."
- The hostess state is set to `greeting` during that opening moment.
- Realtime `response.done` transitions the avatar back to `listening` when the voice channel remains live.

## Preservation checks
- Local GLB loading remains primary via `/avatar/hostess.glb`.
- Avatar height and framing were not reduced.
- One-screen no-scroll layout was not changed.
- Voice-controlled journey, checkout, game validation, and pricing/jackpot config remain intact.
- Realtime session route and server-side OpenAI key handling were not changed.

## Safety checks
- Static bundle scan over `.next/static/**` for `OPENAI_API_KEY`, `NEXT_PUBLIC_OPENAI`, `models.readyplayer.me`, and the old remote avatar ID returned no matches.
- Source scan over `src` for restricted user-facing wording returned no matches.

## Remaining limitations
- Live microphone verification requires an interactive browser session with microphone permission and valid server-side OpenAI credentials.
- Mouth-sync quality depends on the morph targets and jaw bones available in `public/avatar/hostess.glb`; the runtime includes morph, jaw-bone, audio-level, and procedural fallbacks.

# Cinematic HUD Interface Layer Test Report - 2026-05-20

## Commands
- `npm run lint` passed.
- `npm run build` passed.
- `npm run build` executed `scripts/check-content.mjs` before `next build`.
- Existing local app route smoke check: `Invoke-WebRequest http://127.0.0.1:3000` returned HTTP 200.
- Local avatar route smoke check: `Invoke-WebRequest http://127.0.0.1:3000/avatar/hostess.glb` returned HTTP 200, `model/gltf-binary`, `4697736` bytes.

## UI layer changes
- The approved blue Baloto background and floating-ball environment were not redesigned.
- `OneScreenExperience.tsx` was rebuilt from a large container-based layout into a cinematic HUD layer.
- Removed the prior large rounded content frame and oversized landing-page headline treatment.
- Added:
  - top HUD chrome line
  - compact brand/game/status indicators
  - radial game orbit overlays
  - floating jackpot indicator
  - circular number chamber
  - circular payment/verification chamber
  - bottom voice command dock
- Reduced text density:
  - removed descriptive paragraph blocks from the primary scene
  - kept current game, jackpot, status, entry/payment metrics, and voice command hints
- Typography now uses tighter uppercase HUD hierarchy instead of large marketing-style hero blocks.

## Hostess integration changes
- `HostessStage.tsx` was adjusted so the caption/voice area reads as translucent stage glass instead of an obvious assistant box.
- `HostessCaption.tsx` now renders as lightweight stage text rather than a framed text panel.
- `VoiceControl.tsx` keeps the browser microphone permission control, then collapses into a subtle live voice status once connected.
- Avatar framing, local GLB loading, and custom hostess animation behavior were preserved.

## Preservation checks
- One-screen no-scroll behavior remains in place.
- Voice-controlled journey code was not redesigned.
- Checkout orchestration was not changed.
- Game validation and pricing/jackpot data were not changed.
- Realtime session route and server-side OpenAI key handling were not changed.

## Safety checks
- Static bundle scan over `.next/static/**` for `OPENAI_API_KEY`, `NEXT_PUBLIC_OPENAI`, `models.readyplayer.me`, and the old remote avatar ID returned no matches.
- Source scan over `src` for restricted user-facing wording returned no matches.

## Remaining limitations
- Visual review was performed through source inspection, production build, and local HTTP smoke checks in this tool session. Interactive browser/microphone verification still requires a browser session with microphone permission and valid server-side OpenAI credentials.
