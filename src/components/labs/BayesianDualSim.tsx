"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Filter, AlertTriangle, CheckCircle2, GitBranch } from "lucide-react";
import type { CustomBayesianScenario } from "@/lib/types";

interface BayesianDualSimProps {
  predictedPercent: number;
  allowExploreControls: boolean;
  customScenario?: CustomBayesianScenario;
  onParameterInteract?: () => void;
}

export function BayesianDualSim({
  predictedPercent,
  allowExploreControls,
  customScenario,
  onParameterInteract,
}: BayesianDualSimProps) {
  const [prevalence, setPrevalence] = useState(customScenario?.prevalence ?? 1.0);
  const [sensitivity, setSensitivity] = useState(customScenario?.sensitivity ?? 95);
  const [falsePosRate, setFalsePosRate] = useState(customScenario?.falsePosRate ?? 10);
  const [filterPositiveOnly, setFilterPositiveOnly] = useState(false);

  useEffect(() => {
    if (customScenario) {
      setPrevalence(customScenario.prevalence);
      setSensitivity(customScenario.sensitivity);
      setFalsePosRate(customScenario.falsePosRate);
    }
  }, [customScenario]);

  const entityPlural = customScenario?.entityPlural ?? "people";
  const conditionLabel = customScenario?.conditionLabel ?? "truly sick";
  const alertLabel = customScenario?.alertLabel ?? "positive alerts";

  const stats = useMemo(() => {
    const total = 1000;
    const sick = Math.max(1, Math.round((prevalence / 100) * total));
    const healthy = total - sick;
    const truePos = Math.max(1, Math.round(sick * (sensitivity / 100)));
    const falseNeg = Math.max(0, sick - truePos);
    const falsePos = Math.round(healthy * (falsePosRate / 100));
    const trueNeg = Math.max(0, healthy - falsePos);

    const exactSick = (prevalence / 100) * total;
    const exactHealthy = total - exactSick;
    const exactTP = exactSick * (sensitivity / 100);
    const exactFN = exactSick - exactTP;
    const exactFP = exactHealthy * (falsePosRate / 100);
    const exactTN = exactHealthy - exactFP;
    const exactPosterior = (exactTP / (exactTP + exactFP)) * 100;

    const pUser = Math.min(99, Math.max(1, predictedPercent)) / 100;
    const sens = sensitivity / 100;
    const fpr = falsePosRate / 100;
    const impliedPrevalence =
      ((pUser * fpr) / (sens * (1 - pUser) + pUser * fpr)) * 100;

    const prev = prevalence / 100;
    const impliedFpr =
      ((prev * sens * (1 - pUser)) / (pUser * (1 - prev))) * 100;

    return {
      total,
      sick,
      healthy,
      truePos,
      falseNeg,
      falsePos,
      trueNeg,
      exactSick,
      exactHealthy,
      exactTP,
      exactFN,
      exactFP,
      exactTN,
      exactPosterior,
      impliedPrevalence,
      impliedFpr,
    };
  }, [prevalence, sensitivity, falsePosRate, predictedPercent]);

  const dots = useMemo(() => {
    const arr: ("tp" | "fn" | "fp" | "tn")[] = [];
    for (let i = 0; i < stats.truePos; i++) arr.push("tp");
    for (let i = 0; i < stats.falseNeg; i++) arr.push("fn");
    for (let i = 0; i < stats.falsePos; i++) arr.push("fp");
    while (arr.length < 1000) arr.push("tn");
    return arr;
  }, [stats]);

  const gap = Math.abs(predictedPercent - stats.exactPosterior);
  const isWellCalibrated = gap <= 12;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setFilterPositiveOnly((v) => !v);
            onParameterInteract?.();
          }}
          aria-pressed={filterPositiveOnly}
          className={`inline-flex min-h-9 items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
            filterPositiveOnly
              ? "bg-[#0B5FFF] text-white"
              : "bg-[#101A28] text-white hover:bg-[#1E2E45]"
          }`}
        >
          <Filter className="h-4 w-4" aria-hidden="true" />
          {filterPositiveOnly
            ? `Showing Positive Tests Only (Click to show all 1,000 ${entityPlural})`
            : `Isolate Positive Tests in 1,000-${entityPlural === "people" ? "Person" : "Item"} Cohort`}
        </button>

        <div className="font-mono-num text-xs text-[#43536B]">
          Your prediction:{" "}
          <span className="font-semibold text-[#D92D20]">{predictedPercent}%</span>{" "}
          vs. True Bayes Posterior:{" "}
          <span className="font-semibold text-[#0B5FFF]">
            {stats.exactPosterior.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Twin World Comparison */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left: Counterfactual World Implied by Mental Model */}
        <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#23344A] bg-[#0D1520] text-white">
          <div className="flex items-center justify-between border-b border-[#23344A] bg-[#131F2E] px-3.5 py-2.5">
            <div>
              <h4 className="font-display text-sm font-semibold">
                World A: What Your {predictedPercent}% Prediction Requires
              </h4>
              <p className="text-xs text-[#94A3B8]">
                Reverse-solving Bayes&apos; theorem for your estimate
              </p>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                isWellCalibrated
                  ? "bg-[#097C52]/25 text-[#6CE9A6]"
                  : "bg-[#D92D20]/25 text-[#FDA29B]"
              }`}
            >
              {isWellCalibrated ? "Calibrated" : `Off by ${gap.toFixed(0)} pts`}
            </span>
          </div>

          <div className="space-y-4 p-4">
            <div className="space-y-2.5">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-[#FDA29B]">Your Predicted P(True | +)</span>
                  <span className="font-mono-num font-semibold text-white">
                    {predictedPercent}%
                  </span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded bg-[#1E2B3C]">
                  <div
                    className="h-full bg-[#F04438] transition-all duration-300"
                    style={{ width: `${predictedPercent}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-[#7DD3FC]">Actual Bayesian P(True | +)</span>
                  <span className="font-mono-num font-semibold text-white">
                    {stats.exactPosterior.toFixed(1)}%
                  </span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded bg-[#1E2B3C]">
                  <div
                    className="h-full bg-[#38BDF8] transition-all duration-300"
                    style={{ width: `${Math.max(2, stats.exactPosterior)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-md border border-[#2A3B52] bg-[#131F2E] p-3.5 text-xs leading-relaxed text-[#CBD5E1]">
              <p className="font-medium text-white">
                For a positive result to truly mean {predictedPercent}% chance, one of two extreme realities would have to exist:
              </p>
              <ul className="mt-2.5 space-y-2">
                <li className="flex items-start justify-between gap-3 border-t border-[#23344A] pt-2">
                  <span>Implied base rate (instead of {prevalence.toFixed(1)}%)</span>
                  <span className="font-mono-num shrink-0 font-semibold text-[#FBBF24]">
                    {stats.impliedPrevalence.toFixed(1)}%
                  </span>
                </li>
                <li className="flex items-start justify-between gap-3 border-t border-[#23344A] pt-2">
                  <span>OR implied false-positive rate (instead of {falsePosRate}%)</span>
                  <span className="font-mono-num shrink-0 font-semibold text-[#FBBF24]">
                    {stats.impliedFpr < 0.1
                      ? stats.impliedFpr.toFixed(3)
                      : stats.impliedFpr.toFixed(1)}
                    %
                  </span>
                </li>
              </ul>
            </div>

            {/* Gigerenzer Natural-Frequency Branching Tree */}
            <div className="rounded-md border border-[#23344A] bg-[#0F1B29] p-3 text-xs">
              <div className="mb-2 flex items-center gap-1.5 font-medium text-[#7DD3FC]">
                <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Natural-Frequency Tree (Gigerenzer, 2003)</span>
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono-num text-[11px]">
                <div className="rounded border border-[#472025] bg-[#1F1418] p-2">
                  <div className="text-[#FDA29B]">
                    {stats.exactSick.toFixed(0)} {conditionLabel}
                  </div>
                  <div className="mt-1 text-white">
                    ├─ <strong className="text-[#F04438]">{stats.exactTP.toFixed(1)}</strong> True +
                  </div>
                  <div className="text-[#94A3B8]">
                    └─ {stats.exactFN.toFixed(1)} Missed −
                  </div>
                </div>
                <div className="rounded border border-[#47381B] bg-[#1F1C14] p-2">
                  <div className="text-[#FCD34D]">
                    {stats.exactHealthy.toFixed(0)} non-cases
                  </div>
                  <div className="mt-1 text-white">
                    ├─ <strong className="text-[#F59E0B]">{stats.exactFP.toFixed(1)}</strong> False +
                  </div>
                  <div className="text-[#94A3B8]">
                    └─ {stats.exactTN.toFixed(1)} True −
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            className={`flex min-h-11 items-center gap-2 border-t border-[#23344A] px-3.5 py-2 text-xs ${
              isWellCalibrated
                ? "bg-[#0F2C22] text-[#A7F3D0]"
                : "bg-[#3A1619] text-[#FECDD3]"
            }`}
          >
            {isWellCalibrated ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                <span>Your intuition correctly weighted the rare base rate against false alarms.</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#F97066]" aria-hidden="true" />
                <span>
                  Base-Rate Neglect: {stats.exactFP.toFixed(0)} false alarms overwhelm{" "}
                  {stats.exactTP.toFixed(1)} true cases!
                </span>
              </>
            )}
          </div>
        </div>

        {/* Right: Actual 1,000-Item Natural-Frequency Cohort */}
        <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#23344A] bg-[#0D1520] text-white">
          <div className="flex items-center justify-between border-b border-[#23344A] bg-[#131F2E] px-3.5 py-2.5">
            <div>
              <h4 className="font-display text-sm font-semibold">
                World B: Actual 1,000-{entityPlural === "people" ? "Person" : "Item"} Cohort
              </h4>
              <p className="text-xs text-[#94A3B8]">
                Every dot = 1 real case screened
              </p>
            </div>
            <span className="rounded-full bg-[#0B5FFF]/25 px-2.5 py-0.5 text-xs font-medium text-[#7DD3FC]">
              Natural frequency grid
            </span>
          </div>

          <div className="p-4">
            <svg
              viewBox="0 0 400 212"
              className="w-full"
              role="img"
              aria-label={`1000 item population grid showing ${stats.truePos} true positives, ${stats.falsePos} false positives, ${stats.falseNeg} false negatives, and ${stats.trueNeg} true negatives`}
            >
              {dots.map((type, idx) => {
                const col = idx % 40;
                const row = Math.floor(idx / 40);
                const cx = col * 10 + 5;
                const cy = row * 8.4 + 5;

                let fill = "#27374D";
                let opacity = filterPositiveOnly ? 0.14 : 0.72;
                let r = 2.7;

                if (type === "tp") {
                  fill = "#F04438";
                  opacity = 1;
                  r = filterPositiveOnly ? 3.5 : 3.1;
                } else if (type === "fp") {
                  fill = "#F59E0B";
                  opacity = 1;
                  r = filterPositiveOnly ? 3.2 : 2.9;
                } else if (type === "fn") {
                  fill = "#94A3B8";
                  opacity = filterPositiveOnly ? 0.14 : 0.85;
                }

                return (
                  <circle
                    key={idx}
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill={fill}
                    opacity={opacity}
                  />
                );
              })}
            </svg>

            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <div className="rounded bg-[#131F2E] px-2.5 py-1.5">
                <div className="flex items-center gap-1.5 text-[#FDA29B]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F04438]" />
                  <span>True Pos</span>
                </div>
                <div className="font-mono-num mt-0.5 text-sm font-semibold text-white">
                  {stats.exactTP.toFixed(1)}
                </div>
              </div>
              <div className="rounded bg-[#131F2E] px-2.5 py-1.5">
                <div className="flex items-center gap-1.5 text-[#FCD34D]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
                  <span>False Pos</span>
                </div>
                <div className="font-mono-num mt-0.5 text-sm font-semibold text-white">
                  {stats.exactFP.toFixed(1)}
                </div>
              </div>
              <div className="rounded bg-[#131F2E] px-2.5 py-1.5">
                <div className="flex items-center gap-1.5 text-[#7DD3FC]">
                  <span>True / All +</span>
                </div>
                <div className="font-mono-num mt-0.5 text-sm font-semibold text-[#38BDF8]">
                  {stats.exactPosterior.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>

          <div className="flex min-h-11 items-center justify-between border-t border-[#23344A] bg-[#131F2E] px-3.5 py-2 text-xs text-[#CBD5E1]">
            <span>
              Out of{" "}
              <strong className="font-mono-num text-white">
                {(stats.exactTP + stats.exactFP).toFixed(1)}
              </strong>{" "}
              {alertLabel}, only{" "}
              <strong className="font-mono-num text-[#FDA29B]">
                {stats.exactTP.toFixed(1)}
              </strong>{" "}
              are {conditionLabel}.
            </span>
          </div>
        </div>
      </div>

      {/* Manipulable Sandbox Controls */}
      {allowExploreControls && (
        <div className="rounded-lg border border-[#D6DFE9] bg-[#F8FAFC] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-sm font-semibold text-[#101A28]">
              Sandbox controls: see how base rate &amp; false-positive rate reshape reality
            </h4>
            <button
              type="button"
              onClick={() => {
                setPrevalence(customScenario?.prevalence ?? 1.0);
                setSensitivity(customScenario?.sensitivity ?? 95);
                setFalsePosRate(customScenario?.falsePosRate ?? 10);
                onParameterInteract?.();
              }}
              className="rounded-md border border-[#D6DFE9] bg-white px-2.5 py-1 text-xs font-medium text-[#101A28] hover:bg-[#EDF1F7]"
            >
              Reset defaults
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="bayes-prev"
                className="flex justify-between text-xs font-medium text-[#43536B]"
              >
                <span>Prevalence (base rate)</span>
                <span className="font-mono-num text-[#101A28]">
                  {prevalence.toFixed(1)}%
                </span>
              </label>
              <input
                id="bayes-prev"
                type="range"
                min={0.5}
                max={30}
                step={0.5}
                value={prevalence}
                onChange={(e) => {
                  setPrevalence(Number(e.target.value));
                  onParameterInteract?.();
                }}
                className="mt-1.5 w-full"
              />
            </div>

            <div>
              <label
                htmlFor="bayes-sens"
                className="flex justify-between text-xs font-medium text-[#43536B]"
              >
                <span>Test sensitivity P(+ | True)</span>
                <span className="font-mono-num text-[#101A28]">{sensitivity}%</span>
              </label>
              <input
                id="bayes-sens"
                type="range"
                min={60}
                max={99}
                step={1}
                value={sensitivity}
                onChange={(e) => {
                  setSensitivity(Number(e.target.value));
                  onParameterInteract?.();
                }}
                className="mt-1.5 w-full"
              />
            </div>

            <div>
              <label
                htmlFor="bayes-fpr"
                className="flex justify-between text-xs font-medium text-[#43536B]"
              >
                <span>False-positive rate P(+ | False)</span>
                <span className="font-mono-num text-[#101A28]">{falsePosRate}%</span>
              </label>
              <input
                id="bayes-fpr"
                type="range"
                min={0.5}
                max={25}
                step={0.5}
                value={falsePosRate}
                onChange={(e) => {
                  setFalsePosRate(Number(e.target.value));
                  onParameterInteract?.();
                }}
                className="range-calibration mt-1.5 w-full"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
