"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Copy,
  GraduationCap,
  Layers,
  Sparkles,
  Users,
  Wand2,
} from "lucide-react";
import type { CustomBayesianScenario } from "@/lib/types";
import { BayesianDualSim } from "@/components/labs/BayesianDualSim";

const TEMPLATES: CustomBayesianScenario[] = [
  {
    id: "fraud-ai",
    title: "Credit Card AI Fraud Detector",
    domain: "FinTech & Machine Learning",
    entityPlural: "transactions",
    conditionLabel: "actually fraudulent",
    alertLabel: "fraud alerts",
    prevalence: 0.5,
    sensitivity: 96,
    falsePosRate: 4,
    scenarioPrompt:
      "An AI fraud model catches 96% of real fraud and falsely flags 4% of legitimate card swipes. Only 0.5% of transactions are fraudulent. If a swipe triggers a fraud alert, what is the chance it is truly fraud?",
  },
  {
    id: "mri-screen",
    title: "Early Cancer MRI Screening",
    domain: "Medical Diagnostics",
    entityPlural: "patients",
    conditionLabel: "truly malignant",
    alertLabel: "positive scans",
    prevalence: 1.5,
    sensitivity: 92,
    falsePosRate: 8,
    scenarioPrompt:
      "A screening MRI catches 92% of early tumors with an 8% false-positive rate in a cohort with 1.5% prevalence. A scan comes back positive—what is the true probability of malignancy?",
  },
  {
    id: "airport-scan",
    title: "Airport Threat Scanner",
    domain: "Security & Operations",
    entityPlural: "bags",
    conditionLabel: "prohibited items",
    alertLabel: "scanner alarms",
    prevalence: 0.5,
    sensitivity: 98,
    falsePosRate: 5,
    scenarioPrompt:
      "An airport X-ray AI detects 98% of prohibited items and triggers a 5% false alarm rate on safe luggage. Only 0.5% of bags contain prohibited items. When the alarm beeps, how likely is a real threat?",
  },
];

// Modeled AP Physics classroom distribution (N = 36) calibrated to Hestenes FCI (1992) & Hake (1998)
interface CohortCluster {
  id: string;
  name: string;
  preCount: number;
  postCount: number;
  avgPreConf: number;
  isCorrect: boolean;
  peerPrompt: string;
}

const COHORT_CLUSTERS: CohortCluster[] = [
  {
    id: "impetus",
    name: "Impetus Decay Fallacy",
    preCount: 22,
    postCount: 3,
    avgPreConf: 84,
    isCorrect: false,
    peerPrompt:
      "Ask pairs: 'If World A slows down vertically after t = 3.2s, draw the downward force arrow responsible for that deceleration. What physical object in deep space is pushing downward?'",
  },
  {
    id: "hijack",
    name: "Dominant-Force Override",
    preCount: 6,
    postCount: 1,
    avgPreConf: 76,
    isCorrect: false,
    peerPrompt:
      "Have students toggle thrust down to 50% and watch vx stay strictly 10.0 m/s—demonstrating perpendicular independence of velocity components.",
  },
  {
    id: "force-vel",
    name: "Force = Velocity Stall",
    preCount: 2,
    postCount: 0,
    avgPreConf: 68,
    isCorrect: false,
    peerPrompt:
      "Compare 0% Air Drag vs. 75% Earth Air Drag side-by-side so students separate Aristotelian friction intuition from vacuum inertia.",
  },
  {
    id: "newton",
    name: "Newtonian Inertial Mastery",
    preCount: 6,
    postCount: 32,
    avgPreConf: 72,
    isCorrect: true,
    peerPrompt:
      "Challenge calibrated students to articulate a 3-link Feynman explanation and predict what happens if a second brief leftward thruster fires at t = 5s.",
  },
];

interface EducatorStudioProps {
  initialScenario?: CustomBayesianScenario | null;
}

export function EducatorStudio({ initialScenario }: EducatorStudioProps) {
  const [subTab, setSubTab] = useState<"builder" | "classroom">("builder");
  const [scenario, setScenario] = useState<CustomBayesianScenario>(
    initialScenario ?? TEMPLATES[0]
  );
  const [studentGuess, setStudentGuess] = useState(85);
  const [copiedLink, setCopiedLink] = useState(false);
  const [cohortView, setCohortView] = useState<"pre" | "post">("pre");
  const [selectedClusterId, setSelectedClusterId] = useState<string>("impetus");

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    try {
      const encoded = btoa(
        unescape(encodeURIComponent(JSON.stringify(scenario)))
      );
      return `${window.location.origin}${window.location.pathname}#custom=${encoded}`;
    } catch {
      return "";
    }
  }, [scenario]);

  const handleCopyShareLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Fallback: update URL hash directly
      window.location.hash = shareUrl.split("#")[1] ?? "";
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  const selectedCluster =
    COHORT_CLUSTERS.find((c) => c.id === selectedClusterId) ?? COHORT_CLUSTERS[0];

  return (
    <section className="space-y-6" aria-labelledby="educator-heading">
      {/* Top Studio Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-[#D6DFE9] bg-white p-5 sm:p-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#0B5FFF]">
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Educator &amp; Extensibility Studio</span>
          </div>
          <h2
            id="educator-heading"
            className="font-display mt-2 text-2xl font-bold text-[#101A28]"
          >
            Author Custom Counterfactual Labs &amp; Inspect Classroom Shifts
          </h2>
          <p className="mt-1 text-sm text-[#43536B]">
            FaultLine isn&apos;t limited to four fixed lessons. Teachers can author custom Bayesian counterfactual simulations with zero-backend shareable links and inspect class-wide misconception clusters.
          </p>
        </div>

        <div className="flex rounded-lg border border-[#D6DFE9] bg-[#F5F7FA] p-1">
          <button
            type="button"
            onClick={() => setSubTab("builder")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
              subTab === "builder"
                ? "bg-[#101A28] text-white"
                : "text-[#43536B] hover:text-[#101A28]"
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
            Custom Lab Builder
          </button>
          <button
            type="button"
            onClick={() => setSubTab("classroom")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
              subTab === "classroom"
                ? "bg-[#101A28] text-white"
                : "text-[#43536B] hover:text-[#101A28]"
            }`}
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            Classroom Heatmap (N=36)
          </button>
        </div>
      </div>

      {/* TAB A: LIVE CUSTOM COUNTERFACTUAL LAB BUILDER */}
      {subTab === "builder" && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#D6DFE9] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-semibold text-[#101A28]">
                  1. Configure Your Custom Bayesian Scenario (Live Preview Below)
                </h3>
                <p className="text-xs text-[#5D6E85]">
                  Load a real-world template or edit any field—then copy a zero-backend student link.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#0B5FFF] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#004AD9] transition-colors"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Copied shareable URL!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Shareable Student Link
                  </>
                )}
              </button>
            </div>

            {/* Quick Real-World Presets */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#5D6E85]">Templates:</span>
              {TEMPLATES.map((tpl) => {
                const active = scenario.id === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setScenario(tpl)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-[#0B5FFF] bg-[#EFF6FF] text-[#0B5FFF]"
                        : "border-[#D6DFE9] bg-white text-[#101A28] hover:bg-[#F5F7FA]"
                    }`}
                  >
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {tpl.title}
                  </button>
                );
              })}
            </div>

            {/* Editable Authoring Form */}
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label
                  htmlFor="custom-title"
                  className="block text-xs font-medium text-[#43536B]"
                >
                  Scenario Title
                </label>
                <input
                  id="custom-title"
                  type="text"
                  value={scenario.title}
                  onChange={(e) =>
                    setScenario({ ...scenario, id: "custom", title: e.target.value })
                  }
                  className="mt-1 w-full rounded-md border border-[#D6DFE9] bg-[#F8FAFC] px-3 py-2 text-sm text-[#101A28]"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-entity"
                  className="block text-xs font-medium text-[#43536B]"
                >
                  Population Unit (plural)
                </label>
                <input
                  id="custom-entity"
                  type="text"
                  value={scenario.entityPlural}
                  onChange={(e) =>
                    setScenario({ ...scenario, entityPlural: e.target.value })
                  }
                  className="mt-1 w-full rounded-md border border-[#D6DFE9] bg-[#F8FAFC] px-3 py-2 text-sm text-[#101A28]"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-guess"
                  className="flex justify-between text-xs font-medium text-[#43536B]"
                >
                  <span>Simulated Student Intuition Guess</span>
                  <span className="font-mono-num font-semibold text-[#D92D20]">
                    {studentGuess}%
                  </span>
                </label>
                <input
                  id="custom-guess"
                  type="range"
                  min={5}
                  max={99}
                  value={studentGuess}
                  onChange={(e) => setStudentGuess(Number(e.target.value))}
                  className="range-fault mt-2.5 w-full"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="custom-prev"
                  className="flex justify-between text-xs font-medium text-[#43536B]"
                >
                  <span>Base Rate (Prevalence)</span>
                  <span className="font-mono-num font-semibold text-[#101A28]">
                    {scenario.prevalence.toFixed(1)}%
                  </span>
                </label>
                <input
                  id="custom-prev"
                  type="range"
                  min={0.5}
                  max={25}
                  step={0.5}
                  value={scenario.prevalence}
                  onChange={(e) =>
                    setScenario({ ...scenario, prevalence: Number(e.target.value) })
                  }
                  className="mt-1.5 w-full"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-sens"
                  className="flex justify-between text-xs font-medium text-[#43536B]"
                >
                  <span>Detector Sensitivity</span>
                  <span className="font-mono-num font-semibold text-[#101A28]">
                    {scenario.sensitivity}%
                  </span>
                </label>
                <input
                  id="custom-sens"
                  type="range"
                  min={60}
                  max={99}
                  step={1}
                  value={scenario.sensitivity}
                  onChange={(e) =>
                    setScenario({ ...scenario, sensitivity: Number(e.target.value) })
                  }
                  className="mt-1.5 w-full"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-fpr"
                  className="flex justify-between text-xs font-medium text-[#43536B]"
                >
                  <span>False Alarm Rate</span>
                  <span className="font-mono-num font-semibold text-[#101A28]">
                    {scenario.falsePosRate}%
                  </span>
                </label>
                <input
                  id="custom-fpr"
                  type="range"
                  min={0.5}
                  max={20}
                  step={0.5}
                  value={scenario.falsePosRate}
                  onChange={(e) =>
                    setScenario({ ...scenario, falsePosRate: Number(e.target.value) })
                  }
                  className="range-calibration mt-1.5 w-full"
                />
              </div>
            </div>
          </div>

          {/* Live Running Custom Dual-World Simulation */}
          <div className="rounded-xl border border-[#D6DFE9] bg-white p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#E6ECF3] pb-3">
              <div>
                <div className="text-xs font-semibold text-[#0B5FFF]">
                  LIVE CUSTOM LAB PREVIEW · {scenario.domain}
                </div>
                <h4 className="font-display text-lg font-bold text-[#101A28]">
                  {scenario.title}
                </h4>
              </div>
              <span className="font-mono-num rounded bg-[#EDF1F7] px-2.5 py-1 text-xs text-[#43536B]">
                URL-hash encoded · Zero backend required
              </span>
            </div>

            <BayesianDualSim
              predictedPercent={studentGuess}
              allowExploreControls={false}
              customScenario={scenario}
            />
          </div>
        </div>
      )}

      {/* TAB B: CLASSROOM COHORT MISCONCEPTION HEATMAP */}
      {subTab === "classroom" && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#D6DFE9] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-1.5 rounded bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E]">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    Illustrative Pilot Dataset · Modeled on Hestenes FCI (1992) &amp; Hake (1998), N = 36
                  </span>
                </div>
                <h3 className="font-display mt-2 text-lg font-bold text-[#101A28]">
                  AP Physics Period 2 — Misconception Distribution &amp; Pre/Post Shift
                </h3>
                <p className="mt-1 text-xs text-[#43536B]">
                  Toggle between Pre-Test and Post-Test to inspect how a 36-student cohort migrates out of entrenched misconceptions after a 15-minute FaultLine session. Click any cluster for a Mazur Peer Instruction discussion prompt.
                </p>
              </div>

              <div className="flex rounded-lg border border-[#D6DFE9] bg-[#F5F7FA] p-1">
                <button
                  type="button"
                  onClick={() => setCohortView("pre")}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    cohortView === "pre"
                      ? "bg-[#D92D20] text-white"
                      : "text-[#43536B] hover:text-[#101A28]"
                  }`}
                >
                  Pre-Test (Before FaultLine)
                </button>
                <button
                  type="button"
                  onClick={() => setCohortView("post")}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    cohortView === "post"
                      ? "bg-[#097C52] text-white"
                      : "text-[#43536B] hover:text-[#101A28]"
                  }`}
                >
                  Post-Test (After FaultLine)
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_1fr]">
              {/* Cluster Bar Breakdown */}
              <div className="space-y-3">
                {COHORT_CLUSTERS.map((c) => {
                  const count = cohortView === "pre" ? c.preCount : c.postCount;
                  const pct = Math.round((count / 36) * 100);
                  const active = selectedClusterId === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedClusterId(c.id)}
                      className={`w-full rounded-lg border p-3.5 text-left transition-colors ${
                        active
                          ? "border-[#0B5FFF] bg-[#EFF6FF]/60"
                          : "border-[#D6DFE9] bg-white hover:bg-[#FAFBFD]"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#101A28]">{c.name}</span>
                        <span className="font-mono-num font-semibold text-[#101A28]">
                          {count} / 36 students ({pct}%)
                        </span>
                      </div>
                      <div className="mt-2 h-3 w-full overflow-hidden rounded bg-[#EDF1F7]">
                        <div
                          className={`h-full transition-all duration-500 ${
                            c.isCorrect ? "bg-[#097C52]" : "bg-[#D92D20]"
                          }`}
                          style={{ width: `${Math.max(2, pct)}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex justify-between text-[11px] text-[#5D6E85]">
                        <span>Avg Pre-Confidence: {c.avgPreConf}%</span>
                        <span>
                          Shift: {c.preCount} → {c.postCount} students
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Targeted Teacher Action Card */}
              <div className="flex flex-col justify-between rounded-xl border border-[#23344A] bg-[#0D1520] p-5 text-white">
                <div>
                  <div className="text-xs font-semibold text-[#7DD3FC]">
                    TEACHER INTERVENTION PLAYBOOK
                  </div>
                  <h4 className="font-display mt-1.5 text-lg font-bold">
                    {selectedCluster.name}
                  </h4>
                  <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                    {selectedCluster.peerPrompt}
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#23344A] pt-4 text-xs">
                  <div className="rounded bg-[#131F2E] p-3">
                    <div className="text-[#94A3B8]">Class Mastery Shift</div>
                    <div className="font-mono-num mt-1 text-lg font-bold text-[#34D399]">
                      17% → 89%
                    </div>
                  </div>
                  <div className="rounded bg-[#131F2E] p-3">
                    <div className="text-[#94A3B8]">Projected Cohort ⟨g⟩</div>
                    <div className="font-mono-num mt-1 text-lg font-bold text-[#38BDF8]">
                      0.87
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
