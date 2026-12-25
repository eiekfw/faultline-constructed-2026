# ConstructEd 2026 — Design & Development Record (`02_design_and_development.md`)

> **Product**: **FaultLine** — Interactive Mental-Model Debugger & Parallel-World Concept Simulator  
> **Live Production URL**: `https://faultline-constructed-2026-nine.vercel.app` (Vercel Production, HTTP 200, public zero-login access)  
> **Stack**: Next.js 15 (App Router) · React 19 · TypeScript 5.8 · Tailwind CSS v4 · HTML5 Canvas & Precision SVG · Lucide Icons  
> **Build Verification**: `tsc --noEmit` (0 errors) · `eslint .` (0 errors, 0 warnings) · `next build` (134 kB First Load JS)

---

## 1. Visual Design System & Brand Identity

To stand apart from generic dark-purple AI hackathon templates and warm-cream editorial defaults, **FaultLine** adopts a **Swiss Laboratory Optical-Bench & Scientific Instrument** visual identity:

- **Color Palette**:
  - Canvas Surface (Optical Bench): `#F5F7FA` with subtle 32px engineering graph-paper hairline grid
  - Elevated Specimen Cards: `#FFFFFF` with `#D6DFE9` 1px crisp borders
  - Oscilloscope Simulation Viewports (used *exclusively* inside live instruments): `#0D1520` / `#131F2E`
  - Primary Blueprint Ink: `#101A28` (secondary `#43536B`, muted `#5D6E85`)
  - **Reality / Verified Law Accent**: Swiss Engineering Cobalt `#0B5FFF` & Oscilloscope Cyan `#38BDF8`
  - **Mental-Model Fault Signal**: Signal Crimson `#D92D20` / `#F04438`
  - **Metacognitive Calibration Alert**: Calibration Ochre `#C77700` / `#F59E0B`
  - **Conceptual Shift Confirmed**: Lab Emerald `#097C52`
- **Typography**:
  - Display & Instrument Headings: `Space Grotesk` (500/600/700)
  - Body Copy & Readability: `Inter` (400/500/600, max-width ≤ 75ch, sentence-case UI labels)
  - Equations, Counters & Telemetry: `IBM Plex Mono` (`font-variant-numeric: tabular-nums`)
- **Accessibility & Modern Web Guidance Compliance**:
  - Semantic landmarks (`<header>`, `<nav aria-label>`, `<main id="main-workspace" tabindex="-1">`, `<footer>`) and skip link.
  - Native accessible `<input type="range">` sliders styled via `accent-color`, explicit `<label htmlFor>` associations, semantic `<table>` with `<caption>` and `<th scope="col">`, `aria-live="polite"` law-violation telemetry banners, visible `:focus-visible` outlines, and `prefers-reduced-motion` support.

---

## 2. Page Architecture & Core Functional Modules

| Module | File(s) | Purpose |
|---|---|---|
| **Studio Shell & Hero** | `src/app/page.tsx`, `src/components/HeroPreview.tsx` | Sticky top navigation, live animated hero trajectory preview contrasting *Impetus Decay* vs. *Newtonian Reality*, 3-pillar ConstructEd explainer, 4-lab grid, and one-click **"30s Judge Demo"** shortcut. |
| **4-Stage Conceptual Change Workbench** | `src/components/LabWorkspace.tsx` | Orchestrates **1. Predict & Confidence → 2. Dual-World Conflict → 3. Parameter Sandbox → 4. Feynman Teach-Back & Transfer Post-Check** with zero login wall and instant validation states. |
| **Lab 01 — Deep-Space Inertia** | `src/components/labs/MechanicsDualSim.tsx` | Synchronized twin 60fps HTML5 `<canvas>` physics viewports simulating *Impetus Decay*, *Dominant-Force Override*, or *Force = Velocity* against real 2D Newtonian kinematics (`F = ma`), complete with velocity vector decomposition and an **Earth Air Drag (`0–100%`)** toggle showing why Earth intuition misfires in vacuum. |
| **Lab 02 — Rare-Disease Paradox** | `src/components/labs/BayesianDualSim.tsx` | Reverse-solves Bayes' theorem to expose the absurd prevalence/false-positive world required by the student's guess alongside a live **1,000-person natural-frequency dot grid** with a one-click **"Isolate Positive Tests"** filter and manipulable prevalence, sensitivity, and false-positive sliders. |
| **Lab 03 — Slope vs. Accumulation** | `src/components/labs/CalculusDualSim.tsx` | Synchronized scrubbable flow-rate curve `r(t)` with exact positive/negative signed area shading and twin animated water reservoirs—making the student's counterfactual tank visibly drain while positive inflow pours in (`t = 2.5h → 6.0h`). |
| **Lab 04 — The Scaling Cliff** | `src/components/labs/ComplexityDualSim.tsx` | Contrasts linear extrapolation against true `O(n²)` vs. `O(n log n)` runtime curves (`n = 1,000 → 150,000`), crossover point detector, 10s SLA crash alert, and an unfair **1×–10× CPU Speedup** slider proving faster hardware cannot rescue bad asymptotics. |
| **Learning Science Engine & Report** | `src/lib/curriculum.ts`, `src/lib/diagnostics.ts`, `src/components/DiagnosticsReport.tsx` | Canonical misconception taxonomy, 2×2 **Metacognitive Calibration Matrix** (detecting *Illusion of Competence* vs. *Calibrated Mastery*), transparent multi-link **Feynman Causal Rubric**, live **Hake's Normalized Gain `⟨g⟩`** benchmarked against Hake (1998), peer-reviewed citations, classroom pilot roadmap, and JSON evidence export. |

---

## 3. Live Browser QA & Issues Resolved

Real Chromium Playwright E2E verification (`verify_e2e.py`) was executed against the running production server (`http://localhost:3100`) at both desktop (`1440×900`) and mobile (`390×844`) viewports:

| Check | Result | Notes |
|---|---|---|
| TypeScript (`tsc --noEmit`) & ESLint (`eslint .`) | **PASS** | 0 errors, 0 warnings |
| Production Build (`next build`) | **PASS** | Static prerendered, 134 kB First Load JS |
| Console Errors / Uncaught Page Errors | **PASS (0)** | Zero errors across all 4 labs + report |
| Overview & Live Hero Trajectory Preview | **PASS** | Smooth animation, zero horizontal overflow |
| Empty Prediction Validation Guard | **PASS** | Alert message blocks submission until choice selected |
| Lab 1–4 Dual-World Counterfactual Triggers | **PASS** | All law violations, 1,000-dot filter, calculus contradiction, and SLA timeout verified |
| Lab 1–2 Feynman Causal Rubric + Transfer Check | **PASS** | 100% causal match + Hake `⟨g⟩ = 1.00` computed live |
| Responsive Check (`1440×900` & `390×844`) | **PASS** | `scrollWidth <= innerWidth` on all tested views |

### Issues Caught & Fixed During Visual Screenshot Audit
1. **Hero Preview SVG right-edge clip**: `Mental Model (Impetus Decay)` was slightly clipped at the right edge; anchored both trajectory labels with `textAnchor="end"` at `x=370` and prevented the header button from wrapping.
2. **Mechanics Canvas top-zone label collision**: Shortened `THRUSTER ON (2.0s)` to `THRUST (2s)` and increased horizontal clearance before `POST-CUTOFF: F_net = 0`.
3. **Feynman causal synonym coverage**: Expanded pattern arrays in Lab 1 (`"no net force"`, `"air friction"`) and Lab 2 (`"most positive"`, `"positive results come from"`) so natural phrasing achieves 100% rubric recognition.
## 4. FaultLine v2 Championship Upgrades (Verified)

Following a judge-grade rubric audit, FaultLine was upgraded to **v2** across all four ConstructEd 2026 judging dimensions:
1. **Direct Trajectory Sketching (`src/components/labs/TrajectorySketchPad.tsx` + `src/lib/sketchClassifier.ts`)**: Learners physically draw their predicted post-cutoff path onto the Lab 1 oscilloscope canvas; a geometric classifier computes slope flattening, heading angle, and path length to diagnose canonical FCI misconceptions and overlays `YOUR SKETCH` inside World A alongside a live **Conservation of Momentum (`|p|`) meter** and optional **Web Audio sonification** (`src/lib/sound.ts`).
2. **Direct Graph-Pin Prediction & Live Water Streams (`CalculusPinPredictor.tsx`, `CalculusDualSim.tsx`)**: Learners click directly on `r(t)` to pin their predicted maximum volume time; animated blue water streams pour into the tank while World A visibly drains, exposing the physical contradiction immediately.
3. **Natural-Frequency Tree & Live Server Race + `O(2ⁿ)` Wall (`BayesianDualSim.tsx`, `ComplexityDualSim.tsx`)**: Added Gigerenzer's arithmetic Natural-Frequency Tree beside the 1,000-dot grid, plus a live 10s-SLA server execution race and `O(2ⁿ) vs O(n³)` exponential wall mode.
4. **Educator & Custom Lab Studio (`src/components/EducatorStudio.tsx`)**: Zero-backend Custom Bayesian Lab Builder encoding teacher-authored scenarios into shareable `#custom=...` URL hashes, paired with an illustrative `N = 36` FCI/Hake classroom Pre/Post misconception heatmap and Peer Instruction playbook.
5. **Pre → Post Calibration Shift Vectors (`DiagnosticsReport.tsx`)**: Captures post-lab confidence on Transfer Checks and plots directional migration arrows (`L1 → L1✓`) moving from *Illusion of Competence* into *Calibrated Mastery*.

All 11/11 v2 Playwright E2E checks (`verify_v2.py`) passed with **0 console errors, 0 page errors, 0 TypeScript errors, 0 ESLint warnings**, and `146 kB` First Load JS.

