# Acceptance Criteria

V1 is complete only when all criteria are satisfied.

---

# Experience

1. The homepage feels like a futuristic luxury casino lobby.

2. The visual design feels cinematic and premium.

3. Motion design feels smooth and polished.

4. The site does not feel gimmicky or cluttered.

---

# AI Hostess

5. The AI hostess visually appears alive.

6. The AI hostess includes:
- idle state
- listening state
- speaking state
- celebration state
- caution state

7. Voice interaction works for core flows.

---

# Games

8. Users can select:
- Baloto
- Revancha
- MiLoto
- ColorLOTO

9. Game rules are correctly validated.

10. Quick-pick works correctly.

---

# Checkout

11. Checkout visually feels complete.

12. Checkout includes:
- review stage
- verification stage
- confirmation stage

13. Confirmation includes:
- ticket-style reference
- AI celebration state

14. No real payment processing occurs.

15. No real ticket submission occurs.

---

# Technical

16. npm run lint passes.

17. npm run build passes.

18. No API keys are exposed client-side.

19. Mobile responsiveness works correctly.

20. Sound controls work correctly.

21. Reduced-motion support exists.

---

# Product Quality

22. The overall experience feels like a production-ready AI casino platform.

23. The AI hostess feels integrated into the environment.

24. The site feels emotionally immersive.

25. The overall UX feels high-end and futuristic.

---

# Localization & Currency

26. The website UI is presented in English (no full multilingual site translation in V1).

27. All jackpot and pricing values display using COP currency formatting and come from
    `src/data/jackpots.ts` / `src/data/pricing.ts` (not hardcoded in components).

---

# Voice & Realtime

28. The AI hostess starts in English and, when the user speaks another language (especially Spanish),
    responds and continues in that language until the user switches.

29. Voice runs over the OpenAI Realtime model `gpt-realtime-2` via a secure server-side ephemeral
    session route; `OPENAI_API_KEY` is never exposed client-side.

30. The hostess uses Lottie animation states (idle, listening, speaking, celebrating, caution), with
    a premium Framer Motion/CSS fallback if assets are unavailable.