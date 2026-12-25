"use client";

import React from "react";
import {
  Download,
  RotateCcw,
  BookOpenCheck,
  Target,
  CheckCircle2,
  AlertTriangle,
  Printer,
} from "lucide-react";
import { LABS } from "@/lib/curriculum";
import { computeHakeMetrics, getQuadrantMeta } from "@/lib/diagnostics";
import type { LabAttempt, LabId } from "@/lib/types";

interface DiagnosticsReportProps {
  attempts: Partial<Record<LabId, LabAttempt>>;
  onOpenLab: (id: LabId) => void;
  onResetAll: () => void;
}

export function DiagnosticsReport({
  attempts,
  onOpenLab,
  onResetAll,
}: DiagnosticsReportProps) {
  const metrics = computeHakeMetrics(attempts);
  const attemptList = LABS.map((lab) => ({
    lab,
    attempt: attempts[lab.id] ?? null,
  }));

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      tool: "FaultLine — Conceptual-Change Diagnostic Studio",
      metrics,
      attempts,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "faultline-diagnostic-evidence.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-6" aria-labelledby="report-heading">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-[#D6DFE9] bg-white p-5 sm:p-6">
        <div className="max-w-2xl">
          <h2
            id="report-heading"
            className="font-display text-2xl font-bold text-[#101A28]"
          >
            Mental-Model Diagnostic Report &amp; Learning Evidence
          </h2>
          <p className="mt-1 text-sm text-[#43536B]">
            Tracks Pre → Post calibration migration, misconception repair, and Hake&apos;s Normalized Conceptual Gain ⟨g⟩ across all four labs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#D6DFE9] bg-white px-3.5 py-2 text-xs font-semibold text-[#101A28] hover:bg-[#F5F7FA]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Print summary
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#D6DFE9] bg-white px-3.5 py-2 text-xs font-semibold text-[#101A28] hover:bg-[#F5F7FA]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export JSON evidence
          </button>
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] px-3.5 py-2 text-xs font-semibold text-[#B42318] hover:bg-[#FEE4E2]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset session
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#D6DFE9] bg-white p-4">
          <div className="text-xs font-medium text-[#5D6E85]">Labs Diagnosed</div>
          <div className="font-mono-num mt-1 text-2xl font-bold text-[#101A28]">
            {metrics.attemptedCount} / 4
          </div>
          <div className="mt-1 text-xs text-[#43536B]">
            {metrics.completedCount} transfer checks completed
          </div>
        </div>

        <div className="rounded-xl border border-[#D6DFE9] bg-white p-4">
          <div className="text-xs font-medium text-[#5D6E85]">
            Illusions of Competence Caught
          </div>
          <div className="font-mono-num mt-1 text-2xl font-bold text-[#D92D20]">
            {metrics.illusionCount}
          </div>
          <div className="mt-1 text-xs text-[#43536B]">
            High confidence (≥60%) + flawed model
          </div>
        </div>

        <div className="rounded-xl border border-[#D6DFE9] bg-white p-4">
          <div className="text-xs font-medium text-[#5D6E85]">
            Mental Models Repaired
          </div>
          <div className="font-mono-num mt-1 text-2xl font-bold text-[#097C52]">
            {metrics.resolvedFaultCount}
          </div>
          <div className="mt-1 text-xs text-[#43536B]">
            Wrong pre-test → correct novel transfer
          </div>
        </div>

        <div className="rounded-xl border border-[#D6DFE9] bg-white p-4">
          <div className="text-xs font-medium text-[#5D6E85]">
            Hake Normalized Gain ⟨g⟩
          </div>
          <div className="font-mono-num mt-1 text-2xl font-bold text-[#0B5FFF]">
            {metrics.normalizedGain !== null
              ? metrics.normalizedGain.toFixed(2)
              : "—"}
          </div>
          <div className="mt-1 text-xs text-[#43536B]">
            {metrics.completedCount > 0
              ? `Pre ${metrics.preScorePercent}% → Post ${metrics.postScorePercent}%`
              : "Complete ≥1 transfer check to compute"}
          </div>
        </div>
      </div>

      {/* 2x2 Metacognitive Calibration Matrix WITH Pre -> Post Migration Arrows */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-[#D6DFE9] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-[#101A28]">
              Metacognitive Calibration Shift Matrix (Pre → Post)
            </h3>
            <span className="font-mono-num text-[11px] text-[#097C52]">
              Dashed arrows = verified migration
            </span>
          </div>
          <p className="mt-1 text-xs text-[#5D6E85]">
            Watch each lab migrate from <strong className="text-[#B42318]">Illusion of Competence</strong> (Pre-Test) into <strong className="text-[#067647]">Calibrated Mastery</strong> (Post-Transfer Check).
          </p>

          <svg
            viewBox="0 0 420 236"
            className="mt-3 w-full"
            role="img"
            aria-label="2 by 2 metacognitive calibration matrix with directional arrows showing pre-test to post-test mental model migration"
          >
            <defs>
              <marker
                id="shiftArrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#097C52" />
              </marker>
            </defs>

            {/* Quadrant backgrounds */}
            <rect x={44} y={14} width={174} height={92} fill="#FEF3F2" stroke="#FECDCA" />
            <rect x={218} y={14} width={174} height={92} fill="#ECFDF3" stroke="#ABEFC6" />
            <rect x={44} y={106} width={174} height={92} fill="#EFF6FF" stroke="#BFDBFE" />
            <rect x={218} y={106} width={174} height={92} fill="#FFFAEB" stroke="#FEDF89" />

            <text x={52} y={30} fill="#B42318" fontSize="10" fontWeight="600">
              Illusion of Competence
            </text>
            <text x={226} y={30} fill="#067647" fontSize="10" fontWeight="600">
              Calibrated Mastery
            </text>
            <text x={52} y={189} fill="#1D4ED8" fontSize="10" fontWeight="600">
              Honest Uncertainty
            </text>
            <text x={226} y={189} fill="#B54708" fontSize="10" fontWeight="600">
              Fragile Understanding
            </text>

            <text x={131} y={218} textAnchor="middle" fill="#43536B" fontSize="10">
              Flawed Mental Model
            </text>
            <text x={305} y={218} textAnchor="middle" fill="#43536B" fontSize="10">
              Accurate Mental Model
            </text>
            <text
              x={16}
              y={106}
              textAnchor="middle"
              fill="#43536B"
              fontSize="10"
              transform="rotate(-90 16 106)"
            >
              Confidence (%)
            </text>

            {/* Plot Pre dots, Post dots, and Pre -> Post Shift Vectors */}
            {attemptList.map(({ lab, attempt }, idx) => {
              if (!attempt) return null;
              const preX = attempt.preCorrect ? 250 + idx * 32 : 76 + idx * 32;
              const preY = 192 - (attempt.confidence / 100) * 162;

              const hasPost = attempt.postCorrect !== null;
              const postConf = attempt.postConfidence ?? 90;
              const postX = attempt.postCorrect ? 250 + idx * 32 : 76 + idx * 32;
              const postY = 192 - (postConf / 100) * 162;

              const migrated = hasPost && !attempt.preCorrect && attempt.postCorrect === true;

              return (
                <g key={lab.id}>
                  {migrated && (
                    <line
                      x1={preX + 10}
                      y1={preY}
                      x2={postX - 12}
                      y2={postY}
                      stroke="#097C52"
                      strokeWidth={2}
                      strokeDasharray="4 3"
                      markerEnd="url(#shiftArrow)"
                    />
                  )}

                  {/* Pre dot (faded slightly if migrated so the shift is crystal clear) */}
                  <circle
                    cx={preX}
                    cy={preY}
                    r={8}
                    fill={attempt.preCorrect ? "#097C52" : "#D92D20"}
                    opacity={migrated ? 0.55 : 1}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  />
                  <text
                    x={preX}
                    y={preY + 3.2}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="8.5"
                    fontWeight="700"
                  >
                    L{lab.order}
                  </text>

                  {/* Post destination dot */}
                  {migrated && (
                    <g>
                      <circle
                        cx={postX}
                        cy={postY}
                        r={9.5}
                        fill="#097C52"
                        stroke="#FFFFFF"
                        strokeWidth={2.2}
                      />
                      <text
                        x={postX}
                        y={postY + 3.2}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="8.5"
                        fontWeight="700"
                      >
                        L{lab.order}✓
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Hake Normalized Gain Benchmark Comparison */}
        <div className="flex flex-col justify-between rounded-xl border border-[#D6DFE9] bg-white p-5">
          <div>
            <h3 className="font-display text-base font-semibold text-[#101A28]">
              Benchmarked Against Physics Education Research (Hake, 1998)
            </h3>
            <p className="mt-1 text-xs text-[#5D6E85]">
              Hake&apos;s normalized gain ⟨g⟩ = (%Post − %Pre) / (100% − %Pre) measures how much of the remaining conceptual gap a learning intervention closes.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-[#43536B]">
                    Traditional Passive Lectures (14 courses, N = 2,084)
                  </span>
                  <span className="font-mono-num font-semibold text-[#101A28]">⟨g⟩ = 0.23</span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded bg-[#EDF1F7]">
                  <div className="h-full bg-[#94A3B8]" style={{ width: "23%" }} />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-[#43536B]">
                    Interactive Engagement Benchmark (48 courses, N = 4,458)
                  </span>
                  <span className="font-mono-num font-semibold text-[#0B5FFF]">⟨g⟩ = 0.48</span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded bg-[#EDF1F7]">
                  <div className="h-full bg-[#0B5FFF]" style={{ width: "48%" }} />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-semibold text-[#101A28]">
                    Your Live FaultLine Session Gain
                  </span>
                  <span className="font-mono-num font-bold text-[#097C52]">
                    {metrics.normalizedGain !== null
                      ? `⟨g⟩ = ${metrics.normalizedGain.toFixed(2)}`
                      : "Pending transfer check"}
                  </span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded bg-[#EDF1F7]">
                  <div
                    className="h-full bg-[#097C52] transition-all duration-300"
                    style={{
                      width: `${Math.max(
                        4,
                        Math.min(100, (metrics.normalizedGain ?? 0) * 100)
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-[#D6DFE9] bg-[#F8FAFC] p-3 text-xs text-[#43536B]">
            <strong>Formula:</strong>{" "}
            <span className="font-mono-num">⟨g⟩ = (Post − Pre) / (100 − Pre)</span>.
            A student who misses a pre-test misconception and then solves the novel transfer check achieves ⟨g⟩ = 1.00 on that concept.
          </div>
        </div>
      </div>

      {/* Per-Lab Diagnostic Ledger Table */}
      <div className="overflow-x-auto rounded-xl border border-[#D6DFE9] bg-white">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <caption className="border-b border-[#E6ECF3] px-5 py-3.5 text-left font-display text-base font-semibold text-[#101A28]">
            Fault-Line Ledger Across All Four STEM Domains
          </caption>
          <thead className="bg-[#F8FAFC] text-xs font-semibold text-[#43536B]">
            <tr>
              <th scope="col" className="px-5 py-3">Lab</th>
              <th scope="col" className="px-4 py-3">Diagnosed Mental Model</th>
              <th scope="col" className="px-4 py-3">Pre → Post Calibration</th>
              <th scope="col" className="px-4 py-3">Feynman Rubric</th>
              <th scope="col" className="px-4 py-3">Transfer Check</th>
              <th scope="col" className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6ECF3]">
            {attemptList.map(({ lab, attempt }) => {
              const q = attempt ? getQuadrantMeta(attempt.quadrant) : null;
              return (
                <tr key={lab.id} className="hover:bg-[#FAFBFD]">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-[#101A28]">
                      L{lab.order}: {lab.title}
                    </div>
                    <div className="text-xs text-[#5D6E85]">{lab.discipline}</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    {attempt ? (
                      <div className="flex items-center gap-1.5 font-medium text-[#101A28]">
                        {attempt.preCorrect ? (
                          <CheckCircle2 className="h-4 w-4 text-[#097C52]" aria-hidden="true" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-[#D92D20]" aria-hidden="true" />
                        )}
                        <span>{attempt.misconceptionName}</span>
                      </div>
                    ) : (
                      <span className="text-[#94A3B8]">Not attempted yet</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    {attempt && q ? (
                      <span className={`font-medium ${q.colorClass}`}>
                        {q.title} ({attempt.confidence}%
                        {attempt.postCorrect === true
                          ? ` → Mastery ${attempt.postConfidence ?? 90}%`
                          : ""}
                        )
                      </span>
                    ) : (
                      <span className="text-[#94A3B8]">—</span>
                    )}
                  </td>
                  <td className="font-mono-num px-4 py-3.5 text-xs">
                    {attempt?.feynmanEvaluation ? (
                      <span className="font-semibold text-[#101A28]">
                        {attempt.feynmanEvaluation.scorePercent}%
                      </span>
                    ) : (
                      <span className="text-[#94A3B8]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    {attempt?.postCorrect === true ? (
                      <span className="rounded-full bg-[#ECFDF3] px-2.5 py-0.5 font-semibold text-[#067647]">
                        Passed
                      </span>
                    ) : attempt?.postCorrect === false ? (
                      <span className="rounded-full bg-[#FEF3F2] px-2.5 py-0.5 font-semibold text-[#B42318]">
                        Needs retry
                      </span>
                    ) : (
                      <span className="text-[#94A3B8]">Pending</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onOpenLab(lab.id)}
                      className="rounded-md border border-[#D6DFE9] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B5FFF] hover:bg-[#EFF6FF]"
                    >
                      {attempt ? "Revisit lab" : "Start lab"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Research & Roadmap */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-[#D6DFE9] bg-white p-5">
          <div className="flex items-center gap-2 font-display text-base font-semibold text-[#101A28]">
            <BookOpenCheck className="h-4 w-4 text-[#0B5FFF]" aria-hidden="true" />
            <span>Peer-Reviewed Foundations</span>
          </div>
          <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#43536B]">
            <li>
              <strong className="text-[#101A28]">Posner et al. (1982)</strong> — Conceptual Change Theory: replacing entrenched beliefs requires visible dissatisfaction with one&apos;s own model before an intelligible replacement sticks.
            </li>
            <li>
              <strong className="text-[#101A28]">Hestenes et al. (1992)</strong> — Force Concept Inventory (FCI): showed 70–85% of intro physics learners hold Aristotelian impetus beliefs even after formula mastery.
            </li>
            <li>
              <strong className="text-[#101A28]">Hake (1998)</strong> — 6,542-student survey proving interactive engagement doubles normalized conceptual gain (⟨g⟩ = 0.48 vs. 0.23).
            </li>
            <li>
              <strong className="text-[#101A28]">Gigerenzer (2003) &amp; Bezuidenhout (1998)</strong> — Natural-frequency trees &amp; grids cure Bayesian base-rate neglect; live rate-vs-integral scrubbing cures calculus peak conflation.
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-[#D6DFE9] bg-white p-5">
          <div className="flex items-center gap-2 font-display text-base font-semibold text-[#101A28]">
            <Target className="h-4 w-4 text-[#097C52]" aria-hidden="true" />
            <span>Classroom Pilot &amp; Scaling Roadmap</span>
          </div>
          <ol className="mt-3 list-decimal space-y-2.5 pl-4 text-xs leading-relaxed text-[#43536B]">
            <li>
              <strong className="text-[#101A28]">Phase 1 — Controlled A/B Pilot (N = 120 AP Physics &amp; Calc students):</strong> Compare FaultLine counterfactual labs against standard video + quiz controls using matched FCI/CCI pre-tests, post-tests, and 14-day delayed transfer checks.
            </li>
            <li>
              <strong className="text-[#101A28]">Phase 2 — Multi-Domain Educator Authoring (Live Prototype in Educator Tab!):</strong> Expand our zero-backend URL-hash Bayesian builder to mechanics, calculus, and chemistry counterfactual schemas with live classroom sync.
            </li>
            <li>
              <strong className="text-[#101A28]">Phase 3 — LMS Integration &amp; Accessibility:</strong> LTI 1.3 export to Canvas/Google Classroom, expanded Web Audio trajectory sonification, and multilingual STEM modules.
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
