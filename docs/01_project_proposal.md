# ConstructEd 2026 — Project Proposal (`01_project_proposal.md`)

> **Hackathon**: ConstructEd 2026 (Hosted by LeapOn on Devpost — `https://constructed-2026.devpost.com/`)  
> **Verified Official Deadline**: December 28, 2026, 9:45 PM PST (**December 29, 2026, 1:45 PM UTC+8**)  
> **Official Theme**: Educational Technology (EdTech) — *"Emphasizing true comprehension over rigid test-taking accuracy"*  
> **Official Pillars**: (1) Understand & Diagnose, (2) Explain & Explore, (3) Support & Empower  
> **Official Judging Breakdown**:
> - Clarity & Significance of Educational Problem — **30%**
> - Creativity & Originality — **25%**
> - Quality of Solution or Prototype — **25%**
> - Depth of Evaluation & Planning — **20%**  
> *(Holistic evaluation across all tracks; AI-assisted development explicitly permitted with disclosure; no mandatory video duration limit, targeting 90–120s English live demo.)*

---

## 1. Ideation & Candidate Evaluation (6 Concepts)

We generated 6 distinct EdTech concepts, explicitly rejecting generic AI chat wrappers, flashcard CRUD apps, and static quiz platforms:

| # | Concept | Core Idea | Problem Clarity (30%) | Creativity & Originality (25%) | Prototype Feasibility & Polish (25%) | Evaluation & Impact Depth (20%) | Verdict |
|---|---|---|---|---|---|---|---|
| **1** | **FaultLine** *(Misconception Seismograph & Parallel-World Concept Simulator)* | Students predict an outcome + rate confidence; the app runs **two live physics/math simulations side-by-side**: *"Your Mental Model World"* (obeying the student's actual misconception until it visibly breaks) vs. *"Reality Engine"*, followed by manipulable exploration, Feynman teach-back rubric, and Hake's Normalized Gain tracking. | **9.8/10** — Directly attacks entrenched STEM misconceptions backed by FCI, Hake (1998), and Gigerenzer (2003). | **9.7/10** — Counterfactual "broken physics/math" split-screen is unforgettable and fundamentally different from any AI tutor chatbot. | **9.6/10** — 100% deterministic 60fps Canvas/SVG math & physics engines in-browser; zero API key failure risk for judges; instant interactive wow. | **9.5/10** — Tracks Confidence vs. Accuracy (Illusion of Competence), Misconception Taxonomy, Transfer Post-Test, and Hake's Normalized Gain `<g>`. | **SELECTED** |
| 2 | **ProofCraft** | Drag-and-drop visual mathematical proof builder with formal step verifier. | 7.5/10 | 8.2/10 | 7.0/10 | 7.5/10 | Rejected — Too niche for non-math judges in a 30s demo. |
| 3 | **LoomLearn** | Adaptive cognitive-load PDF reader generating progressive layers & concept graphs. | 7.8/10 | 5.8/10 | 8.5/10 | 7.2/10 | Rejected — Too close to existing AI study tools (NotebookLM / RemNote). |
| 4 | **SocraticLab** | Voice-driven Feynman method tutor that interrupts with counterexamples. | 8.0/10 | 6.5/10 | 6.8/10 | 7.5/10 | Rejected — Feels like an AI chat wrapper; mic/API friction for judges. |
| 5 | **SpecTrace** | Interactive CS memory & concurrency race-condition visualizer. | 7.5/10 | 8.0/10 | 8.2/10 | 7.0/10 | Rejected — Too narrow (CS-only), weaker general EdTech impact. |
| 6 | **EchoLab** | Multisensory dyslexia & working-memory reading scaffolding studio. | 8.8/10 | 7.5/10 | 8.0/10 | 7.8/10 | Rejected — Harder to prove rapid measurable conceptual shift during a brief demo. |

---

## 2. Final Decision: **FaultLine**

### Product Identity
- **Product Name**: **FaultLine**
- **Tagline**: *Debug Your Mental Model — Don't Just Grade Your Answers.*
- **One-Line Pitch**: An interactive conceptual-change studio that diagnoses hidden STEM misconceptions, simulates *the learner's own flawed intuition side-by-side against reality*, and verifies genuine understanding through hands-on experimentation and Feynman teach-back.

### Core Educational Problem & Research Evidence (30% Weight)
Traditional grading platforms and AI homework helpers treat errors as missing facts—marking an answer `0/1` and showing the right formula. Decades of cognitive science prove this fails:
1. **Entrenched Misconceptions Survive Lectures**: Hestenes, Wells & Swackhamer's *Force Concept Inventory* (1992) revealed that **70–85%** of introductory physics students hold Aristotelian "impetus" beliefs—and pass traditional formula exams without ever abandoning those false mental models.
2. **Passive Instruction Yields Minimal Conceptual Gain**: Richard Hake's landmark 6,542-student study (*American Journal of Physics*, 1998) found traditional courses achieved an average normalized conceptual gain of only **`<g> = 0.23`**, whereas interactive-engagement methods that provoke conceptual conflict more than doubled it to **`<g> = 0.48`**.
3. **Illusion of Competence**: Students frequently hold misconceptions with *high confidence* (e.g., Gigerenzer 2003 showed **>80%** of practicing clinicians fall for Bayesian base-rate neglect on medical screening tests; Bezuidenhout 1998 documented **>65%** of Calculus I students conflating a rate's peak with maximum accumulation).
4. **Why Posner's Conceptual Change Theory Demands Counterfactual Visualization**: Posner et al. (1982) established that learners only replace a flawed mental model when they experience direct **dissatisfaction** with their existing model's predictions, followed by an intelligible, plausible, and fruitful replacement.

### Target Audience
- High school AP/IB and undergraduate STEM students (Physics, Statistics/Probability, Calculus, Computer Science) struggling with counterintuitive foundational concepts.
- STEM educators seeking zero-setup interactive conceptual diagnostics for flipped classrooms and peer instruction.
- Self-learners who want genuine comprehension rather than rote test tricks.

### Key Differentiators (Why FaultLine Stands Apart)
1. **Counterfactual "Your Mental Model" Simulation Engine**: Instead of saying *"Incorrect — the answer is B"*, FaultLine actually **runs a live simulation obeying the student's misconception** side-by-side with **True Reality**, exposing the exact physical or mathematical contradiction in real time.
2. **All Three ConstructEd Pillars in One Cohesive Loop**:
   - *Understand & Diagnose*: Canonical Misconception Classifier + Metacognitive Confidence Calibration (detecting *Illusion of Competence* vs. *Fragile Mastery*).
   - *Explain & Explore*: Dual-world 60fps interactive sandboxes with manipulable parameters (drag/friction, disease base rate, integral time scrubbing, asymptotic input scaling).
   - *Support & Empower*: Non-punitive "Intuition Debugger" framing, adaptive explanatory scaffolds, Feynman plain-language teach-back rubric, and before/after conceptual gain measurement.
3. **Zero-Friction, Zero-API-Failure Reliability**: Every simulation, misconception classifier, causal teach-back rubric, and analytics calculation runs deterministically in the browser at 60fps—instant for judges, zero signup wall, zero broken API keys.

---

## 3. System Architecture & Technical Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript (strict mode)
- **Styling & Aesthetic**: Tailwind CSS v4 with custom Editorial Scientific Instrument design tokens (warm drafting-paper surfaces `#F6F3EC`, carbon ink `#14181F`, seismic terracotta `#D9482B` for mental-model faults, blueprint viridian `#0E7C66` for verified laws, dark oscilloscope simulation bays `#0F141B`, typography pairing `Fraunces` editorial serif + `Plus Jakarta Sans` UI + `JetBrains Mono` telemetry).
- **Simulation Engines** (pure TypeScript + HTML5 Canvas / reactive SVG):
  1. `mechanicsEngine.ts`: 2D kinematics & counterfactual impetus/dominant-force/force-velocity physics integrator with real-time velocity/force vector decomposition and toggleable Earth air-drag comparison.
  2. `bayesianEngine.ts`: 1,000-person natural-frequency population cohort generator + counterfactual world solver (computing the impossible prevalence or false-positive rate required to make the student's estimate true) + Bayesian posterior engine.
  3. `calculusEngine.ts`: Exact piecewise/smooth rate function `r(t)`, derivative `r'(t)`, signed Riemann/exact integral `V(t)`, and counterfactual "Peak = Max" broken-reservoir simulator.
  4. `complexityEngine.ts`: Real-time asymptotic operation counter, crossover-point solver, and live request-queue saturation simulator contrasting linear extrapolation against real `O(n²)` vs `O(n log n)` / `O(2ⁿ)` blowup.
- **Diagnostic & Learning Science Engine** (`diagnosticEngine.ts`):
  - Maps user predictions to named canonical misconceptions with research citations.
  - Computes 2×2 **Metacognitive Calibration Quadrant** (Confidence × Accuracy).
  - Evaluates **Feynman Teach-Back** explanations using a transparent multi-concept causal mechanism matcher (checking cause, invariant/mechanism, and consequence rather than opaque LLM grades, showing learners exactly which causal link is present or missing).
  - Administers a **Transfer Post-Check** (novel parameter variant) to compute real **Hake's Normalized Gain (`<g>`)** and tracks persistent progress in `localStorage` with JSON report export.
- **Deployment**: Vercel (live public URL) + GitHub public repository.

---

## 4. MVP Features, Bonus Features & Priority Roadmap

### Priority 1 — Core MVP (Must Ship & Excel)
1. **High-Impact Editorial Landing / Studio Header**: Instant value clarity, problem research stats (`<g> = 0.23` vs `0.48`), live mini visual preview, and one-click **"30-Second Judge Tour"** / **"Enter Lab"** CTAs.
2. **4 Full Interactive Conceptual-Change Labs** (each completing the 4-stage loop: *1. Predict & Confidence → 2. Dual-World Counterfactual Conflict → 3. Interactive Sandbox Exploration → 4. Feynman Teach-Back & Transfer Check*):
   - **Lab 01 — Deep-Space Inertia** (Newtonian Mechanics / FCI)
   - **Lab 02 — Rare-Disease Paradox** (Bayesian Base-Rate Neglect)
   - **Lab 03 — Slope vs. Accumulation** (Calculus Derivative/Integral Confusion)
   - **Lab 04 — The Scaling Cliff** (CS Asymptotic Complexity Illusion)
3. **Diagnostic Fault Map & Metacognitive Insights View**:
   - 2×2 Confidence-vs-Accuracy Illusion of Competence Matrix
   - Misconception Radar & Fault-Line Summary across all 4 domains
   - Live Hake Normalized Gain (`<g>`) meter benchmarked against published physics education research
   - Research & Evaluation Roadmap tab (directly addressing the 20% Evaluation & Planning criterion) + Exportable Evidence Report.

### Priority 2 — High-Value Polish (Included)
- **One-Click "Judge Quick-Demo" Preset**: Auto-loads a compelling misconception scenario in Lab 01 or any lab so judges immediately witness the side-by-side counterfactual divergence in < 10 seconds.
- **Responsive Desktop-First + Tablet/Mobile Layout** with clean empty/loading/reset states and keyboard accessibility.
- **Subtle Instrument Micro-Interactions**: Real-time SVG telemetry readouts, animated divergence alerts, smooth phase stepper transitions.

---

## 5. Optimal Demo Flow (for Live Judges & 90–120s Video)
1. **0:00–0:15 (Hook & Problem)**: Open FaultLine landing hero — expose the gap between test accuracy and true comprehension (FCI / Hake `<g>` research) and introduce the dual-world mental-model debugger.
2. **0:15–0:45 (Lab 01 — Newtonian Mechanics Live Walkthrough)**: Make the classic *Impetus Decay* prediction at 85% confidence → Hit **Run Dual-World Simulation** → Watch *"Your Mental Model"* visibly curve and stall with a **Law Violation Alert** right beside *"Newtonian Reality"* gliding cleanly on a straight diagonal → Toggle **Earth Air Drag** slider to reveal *why* human intuition gets tricked!
3. **0:45–1:10 (Lab 02 — Bayesian Paradox + Lab 03 — Calculus Scrubbing)**: Jump to Rare-Disease Paradox, enter 90% (Prosecutor's Fallacy) → Watch the 1,000-person frequency grid collapse to show **9.5 true positives vs. 99 false positives (8.8%)** and drag the Prevalence slider → Brief glimpse of Calculus live tank-scrubbing showing volume still rising even as inflow rate drops!
4. **1:10–1:35 (Feynman Teach-Back + Diagnostic Dashboard)**: Type a causal explanation in the Feynman check (watch causal concept chips light up live) → Pass the transfer check → Open **Diagnostic Insights** showing the 2×2 Illusion-of-Competence Matrix, Fault Map, and Hake's Normalized Gain climbing above the interactive-engagement benchmark.
5. **1:35–1:50 (Impact & Brand Close)**: Highlight Evaluation & Planning roadmap and close on the FaultLine brand identity.
