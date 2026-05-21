# 2026-05-20 - V1 implementation

## Summary
- Replaced the starter app with a full single-page Baloto AI Casino Host experience.
- Added the cinematic casino lobby, animated jackpot presentation, game selection, and responsive stage routing.
- Implemented Baloto, Revancha, MiLoto, and ColorLOTO click flows with centralized rule validation and quick-pick.
- Added the AI hostess visual state system with Lottie loading and Framer Motion/CSS fallback states.
- Added OpenAI Realtime WebRTC voice encapsulated under `src/lib/voice/` plus `POST /api/realtime/session`.
- Added the production-look checkout presentation flow with entry review, method tiles, verification animation, ticket reference, and celebration.
- Added sound controls, Web Audio cues, reduced-motion support, COP pricing/jackpot data, and build-time UI copy guard.

## Acceptance coverage
- AC 1-4: cinematic lobby, premium visual direction, motion, uncluttered structure.
- AC 5-7: living hostess states and Realtime voice integration for core flows.
- AC 8-10: all game flows, validation, and quick-pick.
- AC 11-15: checkout review, verification, confirmation, no real payment or ticket submission.
- AC 16-21: lint/build pass, secret checks, responsive layout, sound controls, reduced motion.
- AC 22-30: production-intent polish, English UI, COP values from data files, secure Realtime model route, Lottie fallback.

## Notes
- Google-hosted fonts were removed from the starter layout so production builds do not require external font fetches.
- `npm run build` now runs `scripts/check-content.mjs` first to guard restricted UI wording under `src/components`.
- The only OpenAI standard key access is in `src/lib/config/env.ts`, imported by the server route.

# 2026-05-20 - Cinematic refinement pass

## Summary
- Stabilized the OpenAI Realtime WebRTC client without changing the architecture:
  - microphone constraints now request echo cancellation, noise suppression, and automatic gain control
  - SDP exchange waits briefly for ICE gathering before posting to `/v1/realtime/calls`
  - connection state changes now update hostess and voice state
  - data-channel sends are queued until open
  - function-call handling now supports both function-argument completion and output-item completion event shapes
- Refined the server ephemeral session route:
  - removed the custom expiry field
  - added near-field input noise reduction
  - tuned server VAD threshold, padding, and silence duration
  - kept `gpt-realtime-2`, secure server-side key usage, and `/v1/realtime/client_secrets`
- Reworked the hostess fallback from a simple geometric figure into a premium cinematic presence:
  - stronger silhouette and body shape
  - breathing motion
  - responsive eye lights
  - speaking/listening waveform
  - core glow and environmental light spill
- Deepened the casino atmosphere:
  - layered animated light rays
  - fog bands
  - floor reflection grid
  - slower cinematic background movement
  - richer vignette/depth hierarchy
- Improved motion pacing:
  - stage transitions now use slower cinematic easing, blur, and focus choreography
  - particle motion is subtler and more atmospheric
- Added restrained room ambience through the existing Web Audio engine, gated by the sound control and user gesture.

## Validation
- `npm run lint` passed.
- `npm run build` passed.
- Restricted UI wording guard passed during `prebuild`.
- Post-build client bundle scan found no `OPENAI_API_KEY` or `NEXT_PUBLIC_OPENAI`.
- Source scan still shows `OPENAI_API_KEY` only in `src/lib/config/env.ts`.

## Notes
- Realtime request/connection changes were aligned with the current official OpenAI Realtime WebRTC documentation for client secrets and calls.
- The fallback hostess remains active when Lottie assets are absent; Lottie assets can still replace it per the existing asset contract.

# 2026-05-20 - Voice-primary journey control

## Summary
- Converted voice from a commentary/control enhancement into the primary journey-control layer.
- Added `src/lib/journey/journeyMachine.ts` for central journey step detection, stage-specific voice help, payment-method normalization, and agent focus mapping.
- Added `src/lib/voice/intentRouter.ts` so Realtime tool calls route through one voice intent layer and then into the same store actions used by manual controls.
- Extended Realtime tools with:
  - `select_payment_method`
  - `confirm_checkout`
  - `go_back`
  - `cancel_checkout`
  - `remove_entry`
  - `choose_manual_pick`
  - `voice_help`
- Fixed the payment-stage break:
  - selecting a payment method no longer starts verification automatically
  - voice can now say “use card,” “use Nequi,” “use Daviplata,” or “use PSE”
  - voice can then say “confirm” or “continue” to start verification and reach ticket confirmation
- Added Daviplata as a supported presentation payment method.
- Added `agentFocus` state and visual rings/selected states so the UI visibly reacts to hostess-controlled areas.
- Added the `guiding` hostess state and wired journey actions to guiding/caution/celebrating state changes.
- Updated the hostess instructions so the model must call tools through checkout and must use `voice_help` for stage-specific options.

## Voice-only journey path
- “Start voice” remains the only required click because browsers require a user gesture for microphone permission.
- After voice is live, the journey can be completed with spoken commands only:
  - “Show me Baloto”
  - “What can I say?”
  - “Quick pick”
  - “Add entry”
  - “Review entry”
  - “Open checkout”
  - “Continue”
  - “Use Nequi” / “Use Daviplata” / “Use PSE” / “Use card”
  - “Confirm”
  - confirmation is reached through the existing verification stage

## Validation
- `npm run lint` passed.
- `npm run build` passed.
- Restricted UI wording guard passed during `prebuild`.
- Static client bundle scan found no `OPENAI_API_KEY` or `NEXT_PUBLIC_OPENAI`.

# 2026-05-20 - Premium visual transformation

## Summary
- Kept game logic, voice logic, checkout logic, journey state, validation rules, and Realtime implementation unchanged.
- Reworked the casino lobby presentation into a more cinematic VIP lounge:
  - larger hero composition
  - richer gold/cyan/purple/red lighting
  - VIP status chips
  - integrated concierge presentation panel
  - stronger jackpot-wall framing
- Deepened the environment:
  - warmer casino-floor background gradients
  - layered moving light beams
  - reflective luxury floor lines
  - jackpot wall glow
  - stronger vignette and depth hierarchy
- Upgraded jackpot cards:
  - premium wall container
  - animated energy bars
  - glow halos
  - more deliberate entrance timing
- Upgraded game cards:
  - casino-table mini scenes
  - per-game accent palettes
  - premium hover lighting
  - stronger glassmorphism and depth
- Refined the hostess visual fallback:
  - more character-like silhouette
  - hair/shoulder forms
  - face-light/eye responsiveness
  - richer stage glow
  - celebration particle halo
  - stronger environmental integration
- Polished checkout visuals:
  - cinematic verification orb
  - rotating secure rings
  - premium ticket confirmation card
  - stronger celebration glow
- Improved global premium finish:
  - richer panel treatment
  - subtler glass highlights
  - global presentation vignette
  - slower cinematic stage transitions

## Validation
- `npm run lint` passed.
- `npm run build` passed.
- Restricted UI wording guard passed during `prebuild`.
- Post-build static bundle scan found no `OPENAI_API_KEY` or `NEXT_PUBLIC_OPENAI`.

# 2026-05-20 - One-screen voice-only scene and avatar framing fix

## Summary
- Replaced the old stage foreground switcher with a fixed one-screen experience layer in `src/components/system/OneScreenExperience.tsx`.
- Preserved the approved blue Baloto floating-ball background and ambient particle system.
- Removed the old scrollable lobby/game/entry/checkout foreground from `ExperienceRoot`; all journey states now render inside the same fixed viewport.
- Converted the visible journey UI into voice-led status/orbit/chamber scenes:
  - rotating game attraction orbs
  - jackpot/entry status ribbons
  - animated number chamber
  - voice-only checkout scene
  - spoken payment method visualization
  - verification and confirmation chamber
- Removed rendered manual game grids, payment buttons, checkout forms, and sound sliders from the main experience.
- Kept the one necessary browser-permission affordance as `Enable microphone`; after connection it becomes a passive `Voice live` status.
- Updated the hostess stage so the avatar is higher, larger, and more central, with less of the body hidden behind the voice/caption ribbon.
- Updated `AvatarHost3D.tsx` to:
  - load `/avatar/hostess.glb` through the local-first config path
  - play the first suitable GLB animation when present
  - apply procedural breathing/head/posture motion
  - apply procedural shoulder/arm/hand posing so the avatar does not remain in a raw T-pose if the model has no usable idle clip
  - preserve fallback rendering if the local model fails
- Set `html` and `body` to full height with hidden overflow in `src/app/globals.css`.

## Validation
- `npm run lint` passed.
- `npm run build` passed.
- Local dev route smoke check returned HTTP 200 at `http://127.0.0.1:3001`.
- Local avatar route returned HTTP 200 for `/avatar/hostess.glb`, `Content-Type: model/gltf-binary`, `4697736` bytes.
- Static client bundle scan found no `OPENAI_API_KEY`, `NEXT_PUBLIC_OPENAI`, remote Ready Player Me URL, or old remote avatar ID.
- Source scan over `src` found no restricted user-facing wording.
- Payment/ticket code remains presentation-safe through `assertPresentationSafe`; no real payment or ticket submission integrations were added.

# 2026-05-20 - Custom hostess animation and first-spoken greeting

## Summary
- Replaced the avatar's automatic GLB clip playback behavior with the custom hostess animation layer in `AvatarHost3D.tsx`.
- The GLB still loads locally from `/avatar/hostess.glb`, but no first/default GLB animation is started by the runtime.
- Added custom state behavior for the hostess:
  - `idle`: breathing, posture sway, subtle head movement, blink morphs when present.
  - `greeting`: warm forward/presenter posture and opening speech state.
  - `listening`: attentive head tilt and lean-in.
  - `speaking`: mouth/jaw/viseme morph response, head movement, presenter posture.
  - `guiding`: confident upper-body/arm gesture posture.
  - `celebrating`: brighter expression, warm light, subtle celebration motion.
  - `cautioning`: calmer posture, reduced movement, caution light.
- Added `voiceOutputLevel` to the experience store so Realtime voice output can drive avatar mouth motion.
- Added a remote-output audio meter in `src/lib/voice/realtimeClient.ts` using the Realtime audio stream.
- Added Realtime event fallbacks for `response.audio.delta`, `response.output_audio.delta`, transcript deltas, audio done, and response done.
- Updated `VoiceControl` so the agent speaks first after voice connects:
  - sends a one-time `response.create` welcome instruction after `connection.live`
  - sets the hostess to `greeting`
  - then normal Realtime events transition the avatar back into listening after the response completes
- Preserved the one-screen layout, local GLB loading, voice journey, checkout, validation, and no-scroll behavior.

## Validation
- `npm run lint` passed.
- `npm run build` passed.
- Static bundle scan found no `OPENAI_API_KEY`, `NEXT_PUBLIC_OPENAI`, remote Ready Player Me URL, or old remote avatar ID.
- Source scan over `src` found no restricted user-facing wording.
- Existing dev server smoke check returned HTTP 200 for `http://127.0.0.1:3000`.
- Local avatar route returned HTTP 200 for `/avatar/hostess.glb`, `Content-Type: model/gltf-binary`, `4697736` bytes.

# 2026-05-20 - Cinematic HUD interface layer modernization

## Summary
- Preserved the approved Baloto blue atmospheric background and floating-ball environment.
- Reworked only the foreground interface layer.
- Replaced the large rounded viewport container and landing-page headline composition in `OneScreenExperience.tsx` with a frameless HUD layout:
  - top cinematic chrome line
  - compact brand/game/status readout
  - floating HUD chips
  - radial game orbit indicators
  - compact jackpot readout
  - circular number/payment chambers
  - bottom voice command dock
- Reduced visible text and removed paragraph-style guidance from the primary scene.
- Reduced oversized hero typography and replaced it with tighter uppercase HUD type.
- Removed the old broad glass panel feel from the primary experience area so the UI reads as embedded overlays rather than a desktop page.
- Updated the hostess integration layer:
  - softened the caption/voice area into translucent stage glass
  - removed the strong assistant-card look
  - kept the microphone permission affordance and passive live voice status
- Preserved:
  - one-screen no-scroll behavior
  - voice-first journey
  - local GLB avatar loading
  - checkout flow
  - game validation
  - Realtime voice implementation

## Validation
- `npm run lint` passed.
- `npm run build` passed.
- Build-time content guard passed.
- Static bundle scan found no `OPENAI_API_KEY`, `NEXT_PUBLIC_OPENAI`, remote Ready Player Me URL, or old remote avatar ID.
- Source scan over `src` found no restricted user-facing wording.
- Local app route returned HTTP 200 at `http://127.0.0.1:3000`.
- Local avatar route returned HTTP 200 for `/avatar/hostess.glb`, `Content-Type: model/gltf-binary`, `4697736` bytes.

# 2026-05-20 - Realistic premium entertainment direction

## Summary
- Performed a visual-only direction correction to remove the remaining cold cyber/futuristic feel.
- Preserved the working systems:
  - voice interaction
  - full voice-controlled journey
  - checkout flow
  - game logic
  - validation rules
  - OpenAI Realtime implementation
  - journey state machine
- Replaced the colder atmospheric treatment with a warmer realistic casino-lounge stage:
  - deep velvet red background
  - warm amber stage lighting
  - side curtain-like depth
  - polished floor reflections
  - softer fog and vignette
  - reduced abstract glow and grid styling
- Rebuilt the hostess fallback into a more realistic 3D-style human casino concierge:
  - face, hair, eyes, eyebrows, nose, mouth, neck, shoulders, torso, and outfit cues
  - warmer skin/material gradients
  - natural blinking
  - breathing and posture motion
  - subtle head movement
  - speaking mouth motion
  - listening waveform
  - celebration particles
  - caution color shift
- Removed the floating AI-panel feel from the host stage and integrated the hostess into a podium/stage presentation with warm spotlights.
- Warmed shared UI surfaces across the lobby, game build, entry review, checkout, payment selection, verification, and confirmation.
- Removed remaining `cyan`, `fuchsia`, `purple`, `holographic`, `cyber`, and `sci-fi` styling references from `src/components`.

## Self-revision notes
- Pass 1: Replaced the ambient background with a realistic casino-lounge stage treatment.
- Pass 2: Rebuilt the hostess from a stylized flat character into a layered 3D-rendered CSS/Framer Motion human hostess illusion.
- Pass 3: Removed cold accent styling from shared cards, game controls, checkout, and entry review so later scenes do not revert to a software-dashboard feel.
- Final self-check:
  - The remaining visual language is warmer and more human-centered.
  - The hostess is central, character-like, and physically staged.
  - The environment reads more like premium entertainment venue lighting than a sci-fi interface.
  - Voice-agent control visuals remain intact through focus rings and selected states.

## Validation
- `npm run lint` passed.
- `npm run build` passed.
- Restricted UI wording guard passed during `prebuild`.
- Restricted UI wording scan over `src/components/**` returned no matches.
- Post-build static bundle scan found no `OPENAI_API_KEY` or `NEXT_PUBLIC_OPENAI`.
- Source scan shows `OPENAI_API_KEY` only in `src/lib/config/env.ts`.
- Source scan found no real payment processor, card-data capture, or ticket-submission path.

# 2026-05-20 - Integrated 3D avatar system

## Summary
- Replaced the prior CSS/Lottie host implementation with a real web 3D avatar system.
- Added a React Three Fiber + Three.js + Drei avatar runtime using a Ready Player Me GLB avatar source.
- Removed the old shape-based host code path:
  - `src/components/hostess/Hostess.tsx` now delegates only to the 3D avatar system.
  - the old CSS fallback, Lottie asset loading, and character-shape implementation are no longer used.
  - `lottie-react` was removed from dependencies.
- Added `src/components/avatar/AvatarHost3D.tsx`:
  - loads the GLB avatar in a Three canvas
  - uses realistic scene lighting, spotlight, rim light, contact shadows, and a stage podium
  - maps hostess state to natural body/camera/light/morph behavior
  - supports idle, listening, speaking/guiding, thinking, celebrating, and cautioning states
  - drives breathing, head movement, posture shift, blinking, mouth movement, smile/caution blend shapes when present, and celebration motion
- Reworked the host stage so the avatar owns a physical right-side stage/podium, not a floating assistant panel.
- Shifted the lobby to a more Baloto-branded entertainment floor:
  - blue/yellow dominant environment
  - larger avatar-aware hero layout
  - voice concierge runway instead of a sidebar card
  - stronger animated lottery-ball atmosphere
  - rotating featured attraction remains active
  - game, jackpot, and CTA surfaces were pushed toward Baloto blue/yellow energy

## Dependencies
- Added:
  - `three`
  - `@react-three/fiber`
  - `@react-three/drei`
  - `@types/three`
- Removed:
  - `lottie-react`

## Functionality preservation
- No changes were made to:
  - OpenAI Realtime voice client
  - Realtime session route
  - voice intent router
  - journey state machine
  - game validation
  - pricing/jackpot data
  - checkout orchestrator
- Existing voice/journey state still drives the avatar through `hostessState`.

## Validation
- `npm run lint` passed.
- `npm run build` passed.
- Restricted UI wording guard passed during `prebuild`.
- Restricted UI wording scan over `src/components/**` returned no matches.
- Static client bundle scan found no `OPENAI_API_KEY` or `NEXT_PUBLIC_OPENAI`.
- Source scan shows `OPENAI_API_KEY` only in `src/lib/config/env.ts`.
- Source scan found no real payment processor, card-data capture, or ticket-submission path.
- Scan confirmed no `lottie`, old hostess asset paths, or `HostessFallback` references remain under `src`.
- Local dev server responded with HTTP 200 at `http://127.0.0.1:3001`.

# 2026-05-20 - Local avatar asset fallback

## Summary
- Removed the runtime dependency on the remote Ready Player Me GLB URL.
- Added local avatar configuration:
  - default model path: `/avatar/hostess.glb`
  - config helper: `src/lib/config/avatar.ts`
  - environment option documented in `.env.example`: `NEXT_PUBLIC_AVATAR_MODEL_PATH=/avatar/hostess.glb`
- Created `public/avatar/` with placement documentation for `hostess.glb`.
- Updated `AvatarHost3D.tsx` so it:
  - resolves the configured model path first
  - falls back to `/avatar/hostess.glb`
  - preflights the asset before mounting the GLTF loader
  - avoids `useGLTF.preload` for missing assets
  - catches render/load failures with a local error boundary
  - renders a branded non-technical fallback stage if the GLB is missing or fails
- Voice controls, captions, game flow, and checkout remain usable when the avatar asset is unavailable.

## Validation
- `npm run lint` passed.
- `npm run build` passed.
- Restricted UI wording guard passed during `prebuild`.
- Restricted UI wording scan over `src/components/**` returned no matches.
- Static client bundle scan found no `OPENAI_API_KEY` or `NEXT_PUBLIC_OPENAI`.
- Source scan shows `OPENAI_API_KEY` only in `src/lib/config/env.ts`.
- Source scan found no real payment processor, card-data capture, or ticket-submission path.
- Source scan found no remote Ready Player Me URL or old avatar ID under `src`.
- Local route smoke check returned HTTP 200 at `http://127.0.0.1:3001` with no local GLB present.

# 2026-05-20 - Gamified arena and character realism overhaul

## Summary
- Performed a major visual/animation pass focused on reducing the software/card feel and increasing Baloto entertainment energy.
- Preserved the existing voice, journey, checkout, validation, pricing, jackpot, and Realtime files.
- Upgraded the no-GLB avatar fallback from a flat branded state into a live Three.js human-presenter scene:
  - head, facial features, eyes, eyelids, hair volume, neck, shoulders, torso, arms, outfit accents
  - skin-tone lighting and warm key light
  - natural breathing
  - blinking
  - head/body idle movement
  - speaking mouth movement
  - listening posture
  - caution posture
  - celebration arm/body movement
- Kept the production local GLB path as the preferred avatar source:
  - `/avatar/hostess.glb`
  - `NEXT_PUBLIC_AVATAR_MODEL_PATH`
- Added a new animated Baloto lottery arena:
  - orbiting lottery balls
  - central jackpot chamber
  - animated prize counter
  - host quick-pick CTA
  - Baloto blue/yellow lighting
- Reworked the lobby first impression:
  - bigger game-show language
  - more avatar-aware right-side stage space
  - animated arena before conventional game sections
  - less reliance on rigid card stacks
- Rebuilt jackpot presentation into a horizontal prize belt with animated lottery-ball markers and energy bars.
- Rebuilt checkout verification into a staged draw chamber with orbiting balls and a pulsing center draw.
- Rebuilt confirmation into a more celebratory ticket reveal with animated burst particles.

## Self-revision notes
- Pass 1: Replaced the missing-asset fallback with an animated Three.js human-presenter bust so the host remains character-like even without `hostess.glb`.
- Pass 2: Added the Baloto lottery arena to make the first screen immediately more animated and gamified.
- Pass 3: Converted jackpot and checkout moments from static panels into stage/prize/draw experiences.
- Remaining reality check:
  - A production-quality realistic human requires the final `public/avatar/hostess.glb` asset.
  - The current fallback is a local Three.js human-presenter stand-in, not a photoreal scanned model.

## Validation
- `npm run lint` passed.
- `npm run build` passed.
- Restricted UI wording guard passed during `prebuild`.
- Restricted UI wording scan over `src/components/**` returned no matches.
- Static client bundle scan found no `OPENAI_API_KEY` or `NEXT_PUBLIC_OPENAI`.
- Source scan shows `OPENAI_API_KEY` only in `src/lib/config/env.ts`.
- Source scan found no real payment processor, card-data capture, or ticket-submission path.
- Source scan found no remote Ready Player Me URL or old avatar ID under `src`.
- Local route smoke check returned HTTP 200 at `http://127.0.0.1:3001`.

# 2026-05-20 - Local hostess GLB activation

## Summary
- Confirmed `public/avatar/hostess.glb` is now present.
- Updated the avatar runtime marker to identify the active system as `local-glb-r3f`.
- Kept the avatar source local-first:
  - config path: `NEXT_PUBLIC_AVATAR_MODEL_PATH`
  - default path: `/avatar/hostess.glb`
- Confirmed there is no remote Ready Player Me URL or old hosted avatar ID under `src`.
- Preserved the non-crashing fallback path:
  - configured path is checked first
  - `/avatar/hostess.glb` remains the fallback model path
  - failed/missing/corrupt loads render the local Three.js presenter fallback
- Existing state mapping remains active:
  - idle breathing/head posture
  - listening attention and light response
  - speaking/guiding mouth and head movement
  - caution color/posture
  - celebration gesture/light response

## Validation
- `npm run lint` passed.
- `npm run build` passed.
- GLB header check passed: `glTF` v2, declared length matches actual file size.
- Local route smoke check returned HTTP 200 at `http://127.0.0.1:3001`.
- Local asset route returned HTTP 200 for `/avatar/hostess.glb`, `Content-Type: model/gltf-binary`, `4697736` bytes.
- Restricted UI wording scan over `src/components/**` returned no matches.
- Static client bundle scan found no `OPENAI_API_KEY` or `NEXT_PUBLIC_OPENAI`.
- No tracked changes were made to `src/lib/voice`, `src/lib/journey`, `src/lib/games`, `src/lib/checkout`, or the Realtime session route during this visual-only pass.

# 2026-05-20 - Deep casino entertainment redesign

## Summary
- Performed a serious visual/UX redesign pass focused on premium casino entertainment rather than dashboard polish.
- Preserved the working systems:
  - voice interaction
  - full voice-controlled journey
  - game logic
  - checkout logic
  - validation rules
  - OpenAI Realtime route/client behavior
- Rebuilt the lobby into a content merchandising experience:
  - animated featured attraction
  - rotating featured game presentation
  - casino category rail
  - winners showcase strip
  - promotions carousel
  - game discovery grid with Baloto, MiLoto, ColorLOTO, and Revancha
  - AI Host Recommendations section
- Added casino-entertainment motion motifs:
  - floating chips
  - cards
  - lottery balls
  - jackpot pulses
  - moving energy bars
  - animated promotion surfaces
  - winner strip movement
- Rebuilt the hostess fallback as a visibly human-like animated casino hostess:
  - face/head
  - eyes
  - eyebrows
  - mouth and speech animation
  - styled hair silhouette
  - neck/upper body/torso
  - casino/luxury outfit cues
  - breathing motion
  - head/body movement
  - listening/speaking/caution/celebration visual states
  - celebration halo particles
- Shifted the palette away from cold sci-fi:
  - casino reds
  - luxury gold
  - deep purple
  - cyan/electric blue accents
  - warmer glass surfaces
- Upgraded bet-building and checkout presentation:
  - number controls now read more like lottery balls
  - game stage now has scene/status panels
  - payment methods are more premium and entertainment-styled
  - verification and confirmation retain theatrical motion and glow

## Self-revision notes
- Pass 1: Replaced plain lobby layout with entertainment merchandising sections.
- Pass 2: Rebuilt the host illustration into a human-looking character instead of an abstract glowing figure.
- Pass 3: Added casino-specific motion motifs and upgraded game-building/checkout surfaces.
- Final self-check:
  - The page no longer reads as a dashboard.
  - The AI host is visibly a stylized human casino hostess.
  - The first five seconds now include featured attraction, winner movement, jackpot energy, and a character anchor.
  - The experience is animated and entertainment-led while preserving restrained premium pacing.
  - Voice-agent control remains visually supported through highlighted game/payment/entry states.

## Validation
- `npm run lint` passed.
- `npm run build` passed.
- Restricted UI wording guard passed during `prebuild`.
- Post-build static bundle scan found no `OPENAI_API_KEY` or `NEXT_PUBLIC_OPENAI`.
