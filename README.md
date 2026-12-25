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

**FaultLine** operationalizes Posner's *Conceptual Change Theory (1982)* directly in the browser: instead of telling learners they are wrong, it **runs a live counterfactual simulation obeying the learner's own flawed intuition side-by-side against reality**, exposing the exact physical or mathematical contradiction in real time.

---

## Core Features (Aligned With All Three ConstructEd Pillars)

1. **Understand & Diagnose**
   - **Canonical Misconception Classifier** across 4 high-impact STEM domains.
   - **Confidence Calibration & 2×2 Metacognitive Matrix** catching high-confidence *Illusions of Competence* vs. *Calibrated Mastery* and *Fragile Understanding*.
2. **Explain & Explore (4 Live Dual-World Counterfactual Labs)**
   - **Lab 1 — Deep-Space Inertia (Newtonian Mechanics)**: Twin 60fps HTML5 `<canvas>` physics viewports with velocity vector decomposition and a manipulable **Earth Air Drag (`0–100%`)** slider explaining *why* Earth-bound intuition misfires in vacuum.
   - **Lab 2 — Rare-Disease Paradox (Bayesian Probability)**: Reverse-solves Bayes' theorem to expose the impossible world implied by the student's guess next to a live **1,000-person natural-frequency dot cohort** with one-click positive-test isolation.
   - **Lab 3 — Slope vs. Accumulation (Calculus)**: Scrubbable flow-rate curve `r(t)` with signed-area integral shading and twin animated reservoirs where a "Peak = Max" mental-model tank visibly loses water while positive inflow pours in.
   - **Lab 4 — The Scaling Cliff (CS Algorithms)**: Live asymptotic runtime curves (`O(n²)` vs. `O(n log n)`), crossover threshold detection, SLA timeout simulation, and an unfair **1×–10× CPU Speedup** sandbox proving hardware cannot rescue quadratic blowup.
3. **Support & Empower**
   - Zero-shame, zero-login workbench with a one-click **30-Second Judge Demo**.
   - **Feynman Plain-Language Teach-Back** evaluated by a transparent multi-link causal concept rubric.
   - **Novel Transfer Post-Check** & live **Hake Normalized Gain `⟨g⟩`** diagnostic report with JSON evidence export.

---

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production Build & Checks

```bash
npm run typecheck
npm run lint
npm run build
npm run start
```

---

## Architecture

- `src/lib/curriculum.ts` — Research-backed scenarios, canonical misconception profiles, causal concept rubrics, and novel transfer checks.
- `src/lib/diagnostics.ts` — Metacognitive calibration classifier, transparent Feynman causal rubric engine, Hake Normalized Gain `⟨g⟩` calculator, and `localStorage` persistence.
- `src/components/labs/` — Deterministic 60fps Canvas & SVG dual-world counterfactual simulation engines (`MechanicsDualSim`, `BayesianDualSim`, `CalculusDualSim`, `ComplexityDualSim`).
- `src/components/LabWorkspace.tsx` — Four-stage conceptual-change workbench (*Predict → Conflict → Explore → Verify*).
- `src/components/DiagnosticsReport.tsx` — 2×2 Calibration Scatter Plot, Hake (1998) benchmark comparison, Fault-Line Ledger, Classroom Pilot Roadmap, and JSON evidence exporter.

---

## AI Disclosure

In accordance with ConstructEd 2026 rules, AI coding assistance (Google Antigravity / Gemini) was used to accelerate UI scaffolding, TypeScript simulation engine implementation, automated Playwright QA verification, and demo voiceover synthesis. All educational design choices, mathematical/physical formulations, conceptual-change workflows, and final browser verification were reviewed and validated against published STEM education research.
