# ConstructEd 2026 — Devpost Submission Copy (`devpost_submission.md`)

## Project Name
FaultLine

## Elevator Pitch (166 chars)
An interactive conceptual-change studio that simulates your own flawed STEM mental model side-by-side against reality—turning misconceptions into lasting comprehension.

## Built With (Tags)
next.js, react, typescript, tailwindcss, html5-canvas, svg, vercel

## Try It Out Links
- Live Demo: https://faultline-constructed-2026-nine.vercel.app
- GitHub Repository: https://github.com/eiekfw/faultline-constructed-2026

## Video Demo Link
https://youtu.be/LGtbpOy4Yvw

## About the Project (Devpost Story Markdown)

## Inspiration
Students pass formula exams every day without ever abandoning their flawed intuition. Decades of cognitive science and physics education research reveal a stubborn gap between test-taking accuracy and true comprehension:

- **70–85%** of introductory physics students hold Aristotelian "impetus" beliefs—even after passing `F = ma` formula tests (*Hestenes, Wells & Swackhamer, 1992 — Force Concept Inventory*).
- In Richard Hake's landmark **6,542-student study** (*American Journal of Physics*, 1998), traditional lectures closed barely **23%** of the conceptual gap (`⟨g⟩ = 0.23`), whereas interactive conceptual-conflict engagement more than doubled normalized conceptual gain to **`⟨g⟩ = 0.48`**.
- **>80%** of practicing clinicians fall for Bayesian base-rate neglect on medical screening tests (*Eddy, 1982; Gigerenzer, 2003*), and **>65%** of Calculus I students conflate a flow-rate curve's peak with maximum accumulated volume (*Bezuidenhout, 1998*).

Traditional grading platforms and AI homework chatbots merely mark an answer `0/1` and display the right formula. According to **Posner's Conceptual Change Theory (1982)**, learners only replace an entrenched mental model when they directly experience **cognitive conflict**—watching their own prediction break down—followed by an intelligible, manipulable replacement.

We built **FaultLine** to turn that learning science directly into an interactive browser instrument.

## What it does
**FaultLine** is a zero-login, 60fps interactive conceptual-change studio spanning **four foundational STEM domains**, unified across all three ConstructEd pillars:

1. **Understand & Diagnose**
   - Before running any simulation, learners commit to a prediction and rate their **confidence (10–100%)**.
   - FaultLine classifies canonical misconceptions and maps learners onto a **2×2 Metacognitive Calibration Matrix**, explicitly flagging high-confidence **Illusions of Competence** vs. *Calibrated Mastery*, *Fragile Understanding*, and *Honest Uncertainty*.
2. **Explain & Explore (Dual-World Counterfactual Simulations)**
   - **Lab 1 — Deep-Space Inertia (Newtonian Mechanics)**: Twin synchronized 60fps HTML5 `<canvas>` viewports run **World A (Your Mental Model)** obeying the student's chosen misconception (*Impetus Decay*, *Dominant-Force Override*, or *Force = Velocity*) right beside **World B (Newtonian Reality)**. Real-time telemetry flags the exact conservation law violated, and an **Earth Air Drag (`0–100%`)** slider lets learners see *why* everyday Earth friction fools our space intuition.
   - **Lab 2 — Rare-Disease Paradox (Bayesian Probability)**: Reverse-solves Bayes' theorem to show the impossible prevalence or false-positive rate implied by the learner's guess beside a live **1,000-person natural-frequency dot cohort** with a one-click **Isolate Positive Tests** filter (revealing 9.5 true positives drowned in 99 false alarms = `8.8%`).
   - **Lab 3 — Slope vs. Accumulation (Calculus)**: Synchronizes a scrubbable flow-rate curve `r(t)` with signed-area integral shading and twin animated water reservoirs—exposing the physical contradiction of a "Peak = Max" mental-model tank losing water while positive inflow is still pouring in.
   - **Lab 4 — The Scaling Cliff (CS Algorithms)**: Contrasts linear extrapolation against true `O(n²)` vs. `O(n log n)` runtime curves (`n = 1,000 → 150,000`), SLA timeout alerts, and an unfair **1×–10× CPU Speedup** sandbox proving faster hardware cannot beat bad asymptotics.
3. **Support & Empower**
   - Zero-shame "Intuition Debugger" framing and a one-click **30s Judge Demo**.
   - **Feynman Plain-Language Teach-Back**: Learners explain the causal mechanism in their own words against a transparent 3-link causal rubric that highlights covered vs. missing explanatory links.
   - **Novel Transfer Post-Check & Live Hake Gain Report**: A fresh surface scenario verifies genuine conceptual transfer and computes live **Hake's Normalized Gain `⟨g⟩ = (Post − Pre) / (100 − Pre)`** benchmarked visually against Hake (1998), with JSON evidence export.

## How we built it
- **Frontend & Architecture**: Next.js 15 (App Router), React 19, TypeScript (strict mode), and Tailwind CSS v4 styled with a Swiss Optical-Bench & Oscilloscope visual language (`Space Grotesk`, `Inter`, and `IBM Plex Mono`).
- **Deterministic Simulation Engines**: Built custom pure-TypeScript numerical physics integrators (HTML5 `<canvas>` at 60fps), reverse-Bayesian natural-frequency cohort solvers, Riemann integral rate-reservoir engines, and asymptotic crossover solvers—running 100% client-side with zero API latency, zero signup friction, and zero risk of broken API keys.
- **Verification**: Validated with `tsc --noEmit`, `eslint`, production `next build`, and automated Playwright end-to-end tests across desktop (`1440×900`, `1920×1080`) and mobile (`390×844`) viewports, deployed publicly on Vercel.

## Challenges we ran into
- **Simulating "Broken Physics" Faithfully**: Writing the true physical/mathematical law is straightforward; designing counterfactual engines that smoothly animate *each distinct canonical student misconception* while computing meaningful real-time violation telemetry (such as phantom deceleration under `F_net = 0` or water loss under positive inflow `r(t) > 0`) required careful mathematical modeling.
- **Transparent Plain-English Comprehension Checks Without Black-Box Grading**: Rather than relying on an opaque chatbot score, we engineered a structured 3-link causal rubric per domain that checks cause, invariant mechanism, and consequence—then iterated on synonym coverage through live browser testing so genuine student phrasing is recognized fairly.

## Accomplishments that we're proud of
- Delivering a truly original EdTech prototype that goes far beyond a generic AI chat wrapper—letting learners *watch their own intuition contradict reality in real time*.
- Achieving a lightweight `134 kB` first-load production app with zero login friction, zero console errors, full mobile/desktop responsiveness, and an integrated **30s Judge Demo**.
- Grounding every lab, metric, and UI decision in peer-reviewed education research (Posner 1982, Hestenes 1992, Hake 1998, Gigerenzer 2003, Bezuidenhout 1998, Gal-Ezer & Zur 2004).

## What we learned
- Designing for **conceptual change** requires inverting standard quiz UX: wrong answers aren't failures to hide—they are the exact diagnostic inputs needed to generate memorable counterfactual contrast.
- Visualizing **natural frequencies** (1,000 discrete people) and **physical invariants** (a tank draining while water flows in) unlocks visceral intuition far faster than symbolic algebra alone.

## What's next for FaultLine
1. **Phase 1 — Controlled Classroom A/B Pilot (N = 120 AP Physics & Calculus students)**: Evaluate FaultLine counterfactual labs against standard video + quiz controls using matched FCI/CCI pre-tests, immediate post-tests, and 14-day delayed transfer checks.
2. **Phase 2 — Open Teacher Authoring Schema**: Allow STEM educators to define custom JSON counterfactual labs and share classroom diagnostic links with anonymized class-wide misconception heatmaps.
3. **Phase 3 — LMS Integration & Accessibility**: Add LTI 1.3 integration (Canvas / Google Classroom), trajectory audio sonification for visually impaired learners, and multilingual curriculum packs.

## AI Disclosure
In accordance with ConstructEd 2026 guidelines, AI coding assistance (Google Antigravity / Gemini) was used to accelerate Next.js/TypeScript scaffolding, simulation component implementation, automated Playwright QA testing, and English demo narration synthesis. All pedagogical architecture, mathematical and physical models, misconception taxonomies, visual polish decisions, and live browser verifications were directed and verified against published STEM education research.
