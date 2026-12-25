# FaultLine — Interactive Mental-Model Debugger for STEM

> **Built for ConstructEd 2026 (LeapOn)**  
> **Live Demo**: https://faultline-constructed-2026-nine.vercel.app  
> **Demo Video (2 min)**: https://youtu.be/LGtbpOy4Yvw  
> *Debug your mental model, don't just grade your answers.*

![FaultLine Cover](submission/cover.png)

[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8)](https://tailwindcss.com/)

## Why FaultLine?

Traditional grading platforms and AI homework chatbots treat student mistakes as missing facts—marking an answer `0/1` and showing the correct formula. Decades of cognitive science show that formula drills rarely replace entrenched mental models:

- **70–85%** of introductory physics students hold Aristotelian "impetus" beliefs even after passing formula exams (*Hestenes, Wells & Swackhamer, 1992 — Force Concept Inventory*).
- Traditional passive lectures achieve an average Hake Normalized Conceptual Gain of only **`⟨g⟩ = 0.23`**, whereas interactive conceptual-conflict methods more than double it to **`⟨g⟩ = 0.48`** (*Hake, 1998 — N = 6,542 students*).
- **>80%** of practicing clinicians fall for Bayesian base-rate neglect on rare-disease screening (*Eddy, 1982; Gigerenzer, 2003*), and **>65%** of Calculus I students conflate a rate curve's peak with maximum accumulation (*Bezuidenhout, 1998*).

**FaultLine** operationalizes Posner's *Conceptual Change Theory (1982)* directly in the browser: instead of telling learners they are wrong, it lets them **sketch or pin their own intuition**, then **runs a live counterfactual simulation obeying that exact mental model side-by-side against reality**, exposing the physical or mathematical contradiction in real time.

---

## Core Features (Aligned With All Three ConstructEd Pillars)

1. **Understand & Diagnose**
   - **Direct Trajectory Sketching & Geometric Classifier (Lab 1)**: Learners draw their predicted probe trajectory directly onto a dark oscilloscope canvas; a pure-TypeScript geometric classifier analyzes slope flattening, heading angle, and displacement to diagnose canonical Force Concept Inventory misconceptions—and replays their exact sketch inside World A.
   - **Direct Graph-Pin Prediction (Lab 3)**: Learners click directly on the flow-rate curve to pin when they think the reservoir is fullest.
   - **Confidence Calibration & 2×2 Pre → Post Shift Matrix**: Captures pre- and post-confidence ratings, flags high-confidence *Illusions of Competence*, and draws directional **Pre → Post migration arrows** as mental models shift into *Calibrated Mastery*.

2. **Explain & Explore (4 Live Dual-World Counterfactual Labs)**
   - **Lab 1 — Deep-Space Inertia (Newtonian Mechanics)**: Twin 60fps HTML5 `<canvas>` physics viewports with velocity vector decomposition, live **Conservation of Momentum (`|p|`) meter**, optional **Web Audio physics sonification**, and a manipulable **Earth Air Drag (`0–100%`)** toggle proving why Earth friction fools space intuition.
   - **Lab 2 — Rare-Disease Paradox (Bayesian Probability)**: Reverse-solves Bayes' theorem alongside BOTH a **1,000-person natural-frequency dot cohort** (with one-click positive-test isolation) AND **Gigerenzer's Natural-Frequency Decision Tree**.
   - **Lab 3 — Slope vs. Accumulation (Calculus)**: Scrubbable flow-rate curve `r(t)` with signed-area shading, learner pin overlay, and twin animated reservoirs with **live pouring inlet water streams**—making World A visibly lose water while water pours in.
   - **Lab 4 — The Scaling Cliff (CS Algorithms)**: Live **Production Server Request Race** (`10.0s SLA timeout`), crossover detector, unfair **1×–10× CPU Speedup** slider, and a toggle into the **`O(2ⁿ) vs O(n³)` Exponential Wall**.

3. **Support & Empower + Educator Extensibility Studio**
   - **Zero-Backend Custom Lab Builder (`Educator` Tab)**: Teachers and judges can author custom Bayesian counterfactual scenarios (or start from *AI Fraud Detection*, *Cancer MRI*, or *Airport Security* templates), run the live 1,000-item simulation immediately, and copy a **zero-backend shareable student link (`#custom=...`)**.
   - **Classroom Misconception Heatmap (N = 36 Pilot View)**: Modeled on FCI/Hake empirical distributions, showing Pre vs. Post misconception clusters paired with targeted Mazur Peer Instruction prompts.
   - **Feynman Plain-Language Teach-Back & Hake Gain Report**: Transparent 3-link causal concept rubric, novel transfer post-checks, live **Hake Normalized Gain `⟨g⟩`** benchmarked against Hake (1998), plus printable summary & JSON evidence export.

---

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Build & Quality Checks

```bash
npm run typecheck
npm run lint
npm run build
npm run start
```

---

## Architecture

- `src/lib/sketchClassifier.ts` — Geometric curve classifier analyzing learner-drawn trajectories on the Lab 1 oscilloscope canvas.
- `src/lib/sound.ts` — Zero-dependency Web Audio API sonification engine (muted by default).
- `src/lib/curriculum.ts` & `src/lib/diagnostics.ts` — Research-backed STEM scenarios, canonical misconception taxonomy, transparent Feynman causal rubric, and Hake Normalized Gain `⟨g⟩` engine.
- `src/components/labs/` — `TrajectorySketchPad`, `CalculusPinPredictor`, `MechanicsDualSim`, `BayesianDualSim`, `CalculusDualSim`, `ComplexityDualSim`.
- `src/components/EducatorStudio.tsx` — Zero-backend URL-hash Custom Bayesian Lab Builder & Classroom Cohort Pre/Post Heatmap.
- `src/components/DiagnosticsReport.tsx` — 2×2 Pre → Post Migration Matrix, Hake (1998) benchmark bars, Fault-Line Ledger, Research Foundations, and Classroom Pilot Roadmap.

---

## AI Disclosure

In accordance with ConstructEd 2026 rules, AI coding assistance (Google Antigravity / Gemini) was used to accelerate Next.js/TypeScript scaffolding, simulation & geometric classifier implementation, automated Playwright QA verification, and English demo voiceover synthesis. All educational design choices, mathematical/physical formulations, conceptual-change workflows, and live browser verifications were directed and validated against published STEM education research.
