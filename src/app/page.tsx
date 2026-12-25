"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  CheckCircle2,
  FlaskConical,
  GraduationCap,
  PlayCircle,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { LABS, getLabById } from "@/lib/curriculum";
import {
  classifyCalibration,
  clearStoredAttempts,
  computeHakeMetrics,
  loadStoredAttempts,
  saveStoredAttempts,
} from "@/lib/diagnostics";
import { generatePresetSketch } from "@/lib/sketchClassifier";
import type { CustomBayesianScenario, LabAttempt, LabId } from "@/lib/types";
import { HeroPreview } from "@/components/HeroPreview";
import { LabWorkspace } from "@/components/LabWorkspace";
import { DiagnosticsReport } from "@/components/DiagnosticsReport";
import { EducatorStudio } from "@/components/EducatorStudio";

type ActiveView = "overview" | LabId | "educator" | "report";

export default function FaultLineApp() {
  const [activeView, setActiveView] = useState<ActiveView>("overview");
  const [attempts, setAttempts] = useState<Partial<Record<LabId, LabAttempt>>>({});
  const [hydrated, setHydrated] = useState(false);
  const [workspaceEpoch, setWorkspaceEpoch] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [sharedScenario, setSharedScenario] =
    useState<CustomBayesianScenario | null>(null);

  useEffect(() => {
    setAttempts(loadStoredAttempts());
    setHydrated(true);

    // Support zero-backend shareable custom educator labs via URL hash (#custom=...)
    const hash = window.location.hash;
    if (hash.startsWith("#custom=")) {
      try {
        const raw = hash.slice("#custom=".length);
        const decoded = JSON.parse(decodeURIComponent(escape(atob(raw)))) as CustomBayesianScenario;
        if (decoded && decoded.title && typeof decoded.prevalence === "number") {
          setSharedScenario(decoded);
          setActiveView("educator");
        }
      } catch {
        // Ignore malformed hashes gracefully
      }
    }
  }, []);

  const handleSaveAttempt = (attempt: LabAttempt) => {
    setAttempts((prev) => {
      const next = { ...prev, [attempt.labId]: attempt };
      saveStoredAttempts(next);
      return next;
    });
  };

  const handleResetAll = () => {
    clearStoredAttempts();
    setAttempts({});
  };

  const handleStartJudgeDemo = () => {
    const lab1 = getLabById("mechanics");
    const impetus = lab1.choices?.find((c) => c.id === "impetus-decay");
    if (impetus) {
      const demoAttempt: LabAttempt = {
        labId: "mechanics",
        predictionValue: impetus.id,
        predictionLabel: impetus.shortTitle,
        preCorrect: false,
        confidence: 85,
        quadrant: classifyCalibration(false, 85),
        misconceptionId: impetus.misconceptionId,
        misconceptionName: impetus.misconceptionName,
        lawViolated: impetus.lawViolated,
        drawnPath: generatePresetSketch("impetus-decay"),
        exploredParameters: false,
        feynmanText: "",
        feynmanEvaluation: null,
        transferAnswerId: null,
        postCorrect: null,
        postConfidence: null,
        completedAt: null,
      };
      handleSaveAttempt(demoAttempt);
    }
    setWorkspaceEpoch((v) => v + 1);
    setActiveView("mechanics");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const metrics = computeHakeMetrics(attempts);
  const activeLab =
    activeView !== "overview" &&
    activeView !== "report" &&
    activeView !== "educator"
      ? getLabById(activeView)
      : null;

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Top Instrument Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#D6DFE9] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:flex-nowrap">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => setActiveView("overview")}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#101A28] text-white">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 15h5l3-8 4 11 3-6h5"
                  stroke="#38BDF8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M10 7l4 11"
                  stroke="#F04438"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <div>
              <div className="font-display text-lg font-bold leading-none tracking-tight text-[#101A28]">
                FaultLine
              </div>
              <div className="text-[11px] font-medium text-[#5D6E85]">
                Mental-Model Debugger
              </div>
            </div>
          </button>

          {/* Primary Studio Navigation */}
          <nav aria-label="Studio workspace" className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveView("overview")}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                activeView === "overview"
                  ? "bg-[#101A28] text-white"
                  : "text-[#43536B] hover:bg-[#EDF1F7] hover:text-[#101A28]"
              }`}
            >
              Overview
            </button>

            {LABS.map((lab) => {
              const att = attempts[lab.id];
              const active = activeView === lab.id;
              return (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => setActiveView(lab.id)}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#0B5FFF] text-white"
                      : "text-[#43536B] hover:bg-[#EDF1F7] hover:text-[#101A28]"
                  }`}
                >
                  <span>L{lab.order}</span>
                  <span className="hidden lg:inline">{lab.shortTitle}</span>
                  {hydrated && att?.postCorrect === true && (
                    <CheckCircle2
                      className={`h-3.5 w-3.5 ${active ? "text-white" : "text-[#097C52]"}`}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setActiveView("educator")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                activeView === "educator"
                  ? "bg-[#101A28] text-white"
                  : "text-[#43536B] hover:bg-[#EDF1F7] hover:text-[#101A28]"
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Educator</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView("report")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                activeView === "report"
                  ? "bg-[#101A28] text-white"
                  : "text-[#43536B] hover:bg-[#EDF1F7] hover:text-[#101A28]"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Report</span>
              {hydrated && metrics.attemptedCount > 0 && (
                <span
                  className={`font-mono-num rounded-full px-1.5 text-[10px] ${
                    activeView === "report"
                      ? "bg-white/20 text-white"
                      : "bg-[#0B5FFF]/15 text-[#0B5FFF]"
                  }`}
                >
                  {metrics.attemptedCount}/4
                </span>
              )}
            </button>
          </nav>

          {/* Audio Sonification Toggle + Judge Quick-Start */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? "Mute physics audio cues" : "Enable physics audio cues"}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                soundEnabled
                  ? "border-[#0B5FFF] bg-[#EFF6FF] text-[#0B5FFF]"
                  : "border-[#D6DFE9] bg-white text-[#5D6E85] hover:bg-[#F5F7FA]"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={handleStartJudgeDemo}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#0B5FFF] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#004AD9] transition-colors"
            >
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              30s Judge Demo
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        id="main-workspace"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8"
      >
        {activeView === "overview" && (
          <div className="space-y-8">
            {/* Hero Section */}
            <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.08fr_1fr]">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#D6DFE9] bg-white px-3 py-1 text-xs font-medium text-[#43536B]">
                  <Activity className="h-3.5 w-3.5 text-[#0B5FFF]" aria-hidden="true" />
                  <span>Conceptual-change studio for STEM comprehension</span>
                </div>

                <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-[#101A28] sm:text-5xl">
                  Debug your mental model, don&apos;t just grade your answers.
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-[#43536B]">
                  Most students can memorize formulas and still fail basic conceptual reasoning. FaultLine lets you{" "}
                  <strong className="font-semibold text-[#101A28]">
                    sketch or pin your own intuition, watch it run side-by-side against reality
                  </strong>
                  , and prove lasting conceptual shift through sandbox exploration, Feynman teach-back, and Educator lab authoring.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveView("mechanics")}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#101A28] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E2E45] transition-colors"
                  >
                    <FlaskConical className="h-4 w-4" aria-hidden="true" />
                    Start Lab 1: Sketch Space Inertia
                  </button>
                  <button
                    type="button"
                    onClick={handleStartJudgeDemo}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#0B5FFF] bg-[#EFF6FF] px-5 py-2.5 text-sm font-semibold text-[#0B5FFF] hover:bg-[#DBEAFE] transition-colors"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Launch 30-Second Judge Tour
                  </button>
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-xs text-[#5D6E85]">
                  <span>Zero login required</span>
                  <span>Direct trajectory sketching + 60fps engines</span>
                  <span>Educator Custom Lab Builder included</span>
                </div>
              </div>

              <HeroPreview onTryLab={handleStartJudgeDemo} />
            </section>

            {/* How It Works — 3 ConstructEd Pillars */}
            <section className="rounded-xl border border-[#D6DFE9] bg-white p-5 sm:p-6">
              <h2 className="font-display text-lg font-bold text-[#101A28]">
                Why counterfactual simulation beats right-or-wrong grading
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
                <div className="border-l-2 border-[#D92D20] pl-4">
                  <h3 className="font-display text-sm font-semibold text-[#101A28]">
                    1. Understand &amp; Diagnose
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#43536B]">
                    Draw trajectories or drop pins directly on live curves. FaultLine classifies canonical STEM misconceptions geometrically and pairs them with confidence to catch Illusions of Competence.
                  </p>
                </div>
                <div className="border-l-2 border-[#0B5FFF] pl-4">
                  <h3 className="font-display text-sm font-semibold text-[#101A28]">
                    2. Explain &amp; Explore
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#43536B]">
                    Watch World A (your exact mental model) break conservation or probability laws right beside World B (reality), then manipulate air drag, base rates, or CPU speedup to uncover why.
                  </p>
                </div>
                <div className="border-l-2 border-[#097C52] pl-4">
                  <h3 className="font-display text-sm font-semibold text-[#101A28]">
                    3. Support &amp; Empower
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#43536B]">
                    Verify true mastery via a transparent 3-link Feynman rubric and Pre → Post shift vectors—plus an Educator Studio for authoring shareable custom labs and tracking classroom heatmaps.
                  </p>
                </div>
              </div>
            </section>

            {/* 4 Interactive Labs Selector Grid */}
            <section aria-labelledby="labs-grid-heading">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2
                    id="labs-grid-heading"
                    className="font-display text-xl font-bold text-[#101A28]"
                  >
                    Four Interactive Conceptual-Change Labs
                  </h2>
                  <p className="text-sm text-[#43536B]">
                    Pick any STEM domain to test your intuition against a live dual-world simulation.
                  </p>
                </div>
                <div className="flex flex-wrap gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveView("educator")}
                    className="text-xs font-semibold text-[#101A28] hover:text-[#0B5FFF] hover:underline"
                  >
                    Open Educator &amp; Custom Lab Builder
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveView("report")}
                    className="text-xs font-semibold text-[#0B5FFF] hover:underline"
                  >
                    Open Diagnostic Report &amp; Research Plan
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {LABS.map((lab) => {
                  const att = attempts[lab.id];
                  return (
                    <article
                      key={lab.id}
                      className="flex flex-col justify-between rounded-xl border border-[#D6DFE9] bg-white p-5 transition-colors hover:border-[#0B5FFF]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono-num font-semibold text-[#0B5FFF]">
                            Lab {lab.order} · {lab.discipline}
                          </span>
                          {hydrated && att?.postCorrect === true ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF3] px-2.5 py-0.5 font-medium text-[#067647]">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Verified
                            </span>
                          ) : hydrated && att ? (
                            <span className="rounded-full bg-[#FEF3F2] px-2.5 py-0.5 font-medium text-[#B42318]">
                              In progress
                            </span>
                          ) : (
                            <span className="text-[#5D6E85]">~2 min</span>
                          )}
                        </div>
                        <h3 className="font-display mt-2 text-lg font-bold text-[#101A28]">
                          {lab.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#43536B]">
                          {lab.problemSummary}
                        </p>
                        <p className="mt-2 text-xs font-medium text-[#5D6E85]">
                          Evidence: {lab.prevalenceStat}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#E6ECF3] pt-3.5">
                        <span className="text-xs text-[#5D6E85]">
                          {lab.researchCitation.split(",")[0]}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveView(lab.id);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="rounded-md bg-[#101A28] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0B5FFF] transition-colors"
                        >
                          {att ? "Resume Lab" : "Enter Lab"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {activeLab && (
          <LabWorkspace
            key={`${activeLab.id}-${workspaceEpoch}`}
            lab={activeLab}
            existingAttempt={attempts[activeLab.id]}
            soundEnabled={soundEnabled}
            onSaveAttempt={handleSaveAttempt}
            onGoNextLab={() => {
              const idx = LABS.findIndex((l) => l.id === activeLab.id);
              const next = LABS[idx + 1];
              if (next) {
                setActiveView(next.id);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            onOpenReport={() => {
              setActiveView("report");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            isLastLab={activeLab.order === LABS.length}
          />
        )}

        {activeView === "educator" && (
          <EducatorStudio initialScenario={sharedScenario} />
        )}

        {activeView === "report" && (
          <DiagnosticsReport
            attempts={attempts}
            onOpenLab={(id) => {
              setActiveView(id);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#D6DFE9] bg-white print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-[#5D6E85] sm:px-6">
          <span>
            <strong className="text-[#101A28]">FaultLine</strong> — Built for ConstructEd 2026 (LeapOn)
          </span>
          <span>
            Deterministic in-browser conceptual simulations · Zero tracking · Open EdTech
          </span>
        </div>
      </footer>
    </div>
  );
}
