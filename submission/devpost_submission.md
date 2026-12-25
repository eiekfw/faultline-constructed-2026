# ConstructEd 2026 — Devpost Submission Copy (`devpost_submission.md`, FaultLine v2)

## Project Name
FaultLine

## Elevator Pitch (169 chars)
An interactive conceptual-change studio where learners sketch or pin their STEM intuition, watch it run side-by-side against reality, and prove lasting conceptual shift.

## Built With (Tags)
next.js, react, typescript, tailwindcss, html5, svg, web-audio, vercel

## Try It Out Links
- Live Demo: https://faultline-constructed-2026-nine.vercel.app
- GitHub Repository: https://github.com/eiekfw/faultline-constructed-2026

## Video Demo Link
https://youtu.be/LGtbpOy4Yvw *(replace with re-uploaded v2 demo.mp4 if updating YouTube)*

## About the Project (Devpost Story Markdown)

## Inspiration
Students pass formula exams every day without ever abandoning their flawed intuition. Decades of cognitive science and physics education research reveal a stubborn gap between test-taking accuracy and true comprehension:

- **70–85%** of introductory physics students hold Aristotelian "impetus" beliefs—even after passing `F = ma` formula tests (*Hestenes, Wells & Swackhamer, 1992 — Force Concept Inventory*).
- In Richard Hake's landmark **6,542-student study** (*American Journal of Physics*, 1998), traditional lectures closed barely **23%** of the conceptual gap (`<g> = 0.23`), whereas interactive conceptual-conflict engagement more than doubled normalized conceptual gain to **`<g> = 0.48`**.
- **>80%** of practicing clinicians fall for Bayesian base-rate neglect on medical screening tests (*Eddy, 1982; Gigerenzer, 2003*), and **>65%** of Calculus I students conflate a flow-rate curve's peak with maximum accumulated volume (*Bezuidenhout, 1998*).

Traditional grading platforms and AI homework chatbots merely mark an answer `0/1` and display the right formula. According to **Posner's Conceptual Change Theory (1982)**, learners only replace an entrenched mental model when they directly experience **cognitive conflict**—watching their own prediction break down—followed by an intelligible, manipulable replacement.

We built **FaultLine** to turn that learning science directly into an interactive browser instrument—and an extensible platform for STEM educators.

## What it does
**FaultLine** is a zero-login, 60fps interactive conceptual-change studio spanning **four foundational STEM domains** plus a live **Educator & Custom Lab Studio**, unified across all three ConstructEd pillars:

1. **Understand & Diagnose**
   - **Direct Trajectory Sketching & Geometric Classifier (Lab 1)**: Instead of guessing from multiple choice, learners **physically sketch** their predicted deep-space probe path directly onto a vacuum oscilloscope canvas. Our client-side geometric classifier measures slope flattening, heading angle, and displacement to diagnose canonical Force Concept Inventory misconceptions—and overlays their exact drawn sketch inside World A.
   - **Direct Graph-Pin Prediction (Lab 3)**: Learners click directly on the flow-rate curve `r(t)` to pin when they believe the reservoir is fullest.
   - **Confidence Calibration & 2×2 Pre → Post Shift Matrix**: Captures pre- and post-lab confidence ratings, flags high-confidence **Illusions of Competence**, and plots directional **Pre → Post migration arrows (`L1 → L1✓`)** as mental models shift into *Calibrated Mastery*.

2. **Explain & Explore (Dual-World Counterfactual Simulations)**
   - **Lab 1 — Deep-Space Inertia (Newtonian Mechanics)**: Twin synchronized 60fps HTML5 `<canvas>` viewports run **World A (From Your Sketch)** obeying the learner's drawn rule alongside **World B (Newtonian Reality)**, complete with a live **Conservation of Momentum (`|p|`) meter**, optional **Web Audio physics sonification**, and a manipulable **Earth Air Drag (`0–100%`)** toggle proving why everyday Earth friction fools space intuition.
   - **Lab 2 — Rare-Disease Paradox (Bayesian Probability)**: Reverse-solves Bayes' theorem to expose the impossible prevalence or false-positive world implied by the learner's guess beside BOTH a **1,000-person natural-frequency dot cohort** (with one-click **Isolate Positive Tests** showing 9.5 true positives drowned in 99 false alarms = `8.8%`) AND **Gigerenzer's Natural-Frequency Decision Tree**.
   - **Lab 3 — Slope vs. Accumulation (Calculus)**: Synchronizes a scrubbable flow-rate curve `r(t)` with signed-area integral shading, the learner's pin overlay, and twin animated reservoirs with **live pouring inlet water streams**—exposing the physical contradiction of a "Peak = Max" mental-model tank losing water while blue water visibly pours in.
   - **Lab 4 — The Scaling Cliff (CS Algorithms)**: Contrasts linear extrapolation against true `O(n²)` vs. `O(n log n)` runtime curves (`n = 1,000 -> 150,000`), a **Live Production Server Request Race (`10.0s SLA timeout`)**, an unfair **1×–10× CPU Speedup** sandbox, and a one-click **`O(2ⁿ) vs O(n³)` Exponential Wall** mode.

3. **Support & Empower + Educator Extensibility Studio**
   - **Zero-Backend Custom Lab Builder (`Educator` Tab)**: Teachers and judges can author custom Bayesian counterfactual labs (or load *Credit Card AI Fraud Detector*, *Early Cancer MRI Screening*, or *Airport Threat Scanner* templates), run the live 1,000-item dual-world simulation immediately, and copy a **zero-backend shareable student URL (`#custom=...`)**.
   - **Classroom Misconception Heatmap (`N = 36` Illustrative Pilot View)**: Modeled on FCI (1992) and Hake (1998) empirical distributions, allowing teachers to toggle Pre-Test vs. Post-Test clusters and inspect tailored Mazur Peer Instruction prompts.
   - **Feynman Plain-Language Teach-Back & Hake Gain Report**: Learners explain the causal mechanism in plain English against a transparent 3-link causal rubric, complete a novel transfer check, and track live **Hake's Normalized Gain `<g> = (Post - Pre) / (100 - Pre)`** with printable summaries and JSON evidence export.

## How we built it
- **Frontend & Architecture**: Next.js 15 (App Router), React 19, TypeScript (strict mode), and Tailwind CSS v4 styled with a Swiss Optical-Bench & Oscilloscope visual language (`Space Grotesk`, `Inter`, and `IBM Plex Mono`).
- **Deterministic Simulation & Diagnostic Engines**: Pure-TypeScript 2D numerical physics integrator (`HTML5 Canvas` at 60fps), geometric curve classifier (`sketchClassifier.ts`), zero-dependency Web Audio sonification (`sound.ts`), reverse-Bayesian natural-frequency tree & 1,000-dot cohort solver, Riemann integral reservoir engine, asymptotic crossover & server-race simulator, and URL-hash serializer for zero-backend custom teacher labs.
- **Verification**: Validated with `tsc --noEmit`, `eslint` (0 errors, 0 warnings), production `next build` (`146 kB` First Load JS), and an 11-check automated Playwright end-to-end test suite covering real mouse trajectory sketching, direct graph pinning, live server races, Educator authoring, and Pre → Post calibration shifts, deployed publicly on Vercel.

## Challenges we ran into
- **Geometric Classification of Freehand Student Sketches**: Real mouse/touch strokes vary wildly in jitter, speed, and aspect ratio. We built a robust multi-invariant classifier (total path length, horizontal-vs-vertical heading ratio, and early-vs-late slope drop) backed by pointer capture and `ref`-synchronized stroke buffers so freehand drawings reliably classify into canonical FCI mental models and replay smoothly inside World A.
- **Simulating "Broken Laws" With Clear Physical Contradictions**: Rather than merely drawing static error lines, we engineered counterfactual physics/math rules (e.g., momentum decay under `F_net = 0`, animated inlet water pouring into a shrinking tank) so learners *viscerally feel* why their mental model breaks conservation laws.
- **Zero-Backend Custom Lab Sharing**: Encoding teacher-authored Bayesian scenarios into compact Base64 URL hashes (`#custom=...`) enabled instant classroom sharing with zero server setup, zero accounts, and zero privacy footprint.

## Accomplishments that we're proud of
- Going far beyond an AI chat wrapper or multiple-choice quiz: learners literally **draw their intuition onto a vacuum oscilloscope** and watch it collide with Newton's First Law at 60fps.
- Shipping a complete **Educator Studio** with a working Custom Lab Builder, shareable links, and Classroom Cohort Pre/Post Heatmap inside a lightweight `146 kB` static Next.js app with zero login wall.
- Grounding every lab, shift vector, and gain calculation in peer-reviewed education research (Posner 1982, Hestenes 1992, Hake 1998, Gigerenzer 2003, Bezuidenhout 1998, Gal-Ezer & Zur 2004).

## What we learned
- **Embodied Prediction Beats Multiple Choice**: Having learners physically draw a trajectory or click a curve immediately eliminates test-taking pattern guesses and surfaces genuine mental models.
- **Visualizing Migration Motivates Persistence**: Seeing your own lab marker migrate via a green shift arrow out of *Illusion of Competence* into *Calibrated Mastery* reframes mistakes as measurable growth.

## What's next for FaultLine
1. **Phase 1 — Controlled Classroom A/B Pilot (N = 120 AP Physics & Calculus students)**: Evaluate FaultLine counterfactual labs against standard video + quiz controls using matched FCI/CCI pre-tests, immediate post-tests, and 14-day delayed transfer checks.
2. **Phase 2 — Multi-Domain Educator Authoring**: Extend our URL-hash Custom Lab Builder beyond Bayesian reasoning into custom mechanics, calculus, and chemistry counterfactual schemas with live classroom aggregation.
3. **Phase 3 — LMS Integration & Expanded Accessibility**: Add LTI 1.3 export to Canvas/Google Classroom, expanded Web Audio trajectory sonification for visually impaired learners, and multilingual curriculum packs.

## AI Disclosure
In accordance with ConstructEd 2026 guidelines, AI coding assistance (Google Antigravity / Gemini) was used to accelerate Next.js/TypeScript scaffolding, simulation and geometric classifier implementation, automated Playwright QA verification, and English demo narration synthesis. All pedagogical architecture, mathematical and physical models, misconception taxonomies, visual design iterations, and live browser verifications were directed and validated against published STEM education research.
