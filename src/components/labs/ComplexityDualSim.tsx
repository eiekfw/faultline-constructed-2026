"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Cpu, Zap } from "lucide-react";

interface ComplexityDualSimProps {
  choiceId: string;
  allowExploreControls: boolean;
  onParameterInteract?: () => void;
}

const C_A = 10 / (1000 * 1000);
const C_B = 40 / (1000 * Math.log2(1000));

function timeAMs(n: number, cpuBoostA: number): number {
  return (C_A * n * n) / cpuBoostA;
}

function timeBMs(n: number): number {
  return C_B * n * Math.log2(Math.max(2, n));
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms.toFixed(0)} ms`;
  const s = ms / 1000;
  if (s < 60) return `${s.toFixed(1)} s`;
  const m = s / 60;
  if (m < 60) return `${m.toFixed(1)} min`;
  const hr = m / 60;
  if (hr < 24 * 365) return `${hr.toFixed(0)} hr`;
  return `${(hr / (24 * 365)).toExponential(1)} yrs`;
}

export function ComplexityDualSim({
  choiceId,
  allowExploreControls,
  onParameterInteract,
}: ComplexityDualSimProps) {
  const [mode, setMode] = useState<"quadratic" | "exponential">("quadratic");
  const [n, setN] = useState(100000);
  const [expN, setExpN] = useState(34);
  const [cpuBoostA, setCpuBoostA] = useState(1);

  // Live animated operations race
  const [raceRunning, setRaceRunning] = useState(false);
  const [raceElapsedSec, setRaceElapsedSec] = useState(0);

  const isCorrectChoice = choiceId === "quadratic-explosion";

  const metrics = useMemo(() => {
    if (mode === "exponential") {
      // O(2^n) vs O(n^3) at 1 billion ops/sec (1e6 ops/ms)
      const realA = (Math.pow(2, expN) / 1e6) / cpuBoostA;
      const realB = (Math.pow(expN, 3) / 1e6) + 0.4;
      return {
        realA,
        realB,
        ratio: realA / realB,
        predictedA: 10 * (expN / 10),
        predictedB: 40 * (expN / 10),
        crossoverN: 10,
      };
    }

    const realA = timeAMs(n, cpuBoostA);
    const realB = timeBMs(n);
    const ratio = realA / realB;

    const scaleFrom1k = n / 1000;
    let predictedA = realA;
    let predictedB = realB;

    if (choiceId === "linear-extrapolation") {
      predictedA = 10 * scaleFrom1k;
      predictedB = 40 * scaleFrom1k;
    } else if (choiceId === "roughly-tied") {
      predictedA = 70 * scaleFrom1k;
      predictedB = 65 * scaleFrom1k;
    } else if (choiceId === "hardware-fixes-it") {
      predictedA = (C_A * n * n) / Math.max(5, cpuBoostA);
      predictedB = realB;
    }

    let crossoverN = 1000;
    for (let test = 1000; test <= 250000; test += 500) {
      if (timeAMs(test, cpuBoostA) >= timeBMs(test)) {
        crossoverN = test;
        break;
      }
    }

    return { realA, realB, ratio, predictedA, predictedB, crossoverN };
  }, [mode, n, expN, cpuBoostA, choiceId]);

  useEffect(() => {
    if (!raceRunning) return;
    const id = window.setInterval(() => {
      setRaceElapsedSec((prev) => {
        if (prev >= 10.2) {
          setRaceRunning(false);
          return 10.2;
        }
        return Number((prev + 0.16).toFixed(2));
      });
    }, 45);
    return () => window.clearInterval(id);
  }, [raceRunning]);

  const startRace = () => {
    setRaceElapsedSec(0);
    setRaceRunning(true);
    onParameterInteract?.();
  };

  const racePctA = Math.min(100, ((raceElapsedSec * 1000) / Math.max(10, metrics.realA)) * 100);
  const racePctB = Math.min(100, ((raceElapsedSec * 1000) / Math.max(10, metrics.realB)) * 100);
  const aTimedOut = raceElapsedSec >= 10 && racePctA < 100;

  const chart = useMemo(() => {
    const W = 430;
    const H = 185;
    const padL = 44;
    const padR = 16;
    const padT = 16;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxN = 150000;
    const maxMs = Math.max(110000, timeAMs(150000, 1));

    const toX = (valN: number) => padL + (Math.min(maxN, valN) / maxN) * plotW;
    const toY = (ms: number) =>
      padT + plotH - (Math.min(maxMs, ms) / maxMs) * plotH;

    const ptsA: string[] = [];
    const ptsB: string[] = [];
    for (let i = 0; i <= 50; i++) {
      const sampleN = 1000 + (i / 50) * (maxN - 1000);
      ptsA.push(`${toX(sampleN).toFixed(1)},${toY(timeAMs(sampleN, cpuBoostA)).toFixed(1)}`);
      ptsB.push(`${toX(sampleN).toFixed(1)},${toY(timeBMs(sampleN)).toFixed(1)}`);
    }

    return {
      W,
      H,
      padL,
      padT,
      plotH,
      toX,
      toY,
      pathA: `M ${ptsA.join(" L ")}`,
      pathB: `M ${ptsB.join(" L ")}`,
    };
  }, [cpuBoostA]);

  const maxBarReal = Math.max(metrics.realA, metrics.realB, 100);
  const maxBarMental = Math.max(metrics.predictedA, metrics.predictedB, 100);

  return (
    <div className="space-y-4">
      {/* Input Scale + Live Race Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#D6DFE9] bg-white px-3.5 py-2.5">
        {mode === "quadratic" ? (
          <div className="min-w-[240px] flex-1">
            <label
              htmlFor="cs-n-slider"
              className="flex justify-between text-xs font-medium text-[#43536B]"
            >
              <span>Production input size n (1,000 → 150,000)</span>
              <span className="font-mono-num font-semibold text-[#101A28]">
                n = {n.toLocaleString()} users
              </span>
            </label>
            <input
              id="cs-n-slider"
              type="range"
              min={1000}
              max={150000}
              step={1000}
              value={n}
              onChange={(e) => {
                setN(Number(e.target.value));
                onParameterInteract?.();
              }}
              className="mt-1 w-full"
            />
          </div>
        ) : (
          <div className="min-w-[240px] flex-1">
            <label
              htmlFor="cs-exp-slider"
              className="flex justify-between text-xs font-medium text-[#43536B]"
            >
              <span>Exponential input size n (10 → 46 items)</span>
              <span className="font-mono-num font-semibold text-[#D92D20]">
                n = {expN} (2^{expN} ops)
              </span>
            </label>
            <input
              id="cs-exp-slider"
              type="range"
              min={10}
              max={46}
              step={1}
              value={expN}
              onChange={(e) => {
                setExpN(Number(e.target.value));
                onParameterInteract?.();
              }}
              className="range-fault mt-1 w-full"
            />
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={startRace}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#101A28] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0B5FFF] transition-colors"
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            Run Live Server Race
          </button>
          <button
            type="button"
            onClick={() => {
              setMode(mode === "quadratic" ? "exponential" : "quadratic");
              setRaceElapsedSec(0);
              setRaceRunning(false);
              onParameterInteract?.();
            }}
            className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === "exponential"
                ? "border-[#D92D20] bg-[#FEF3F2] text-[#B42318]"
                : "border-[#D6DFE9] bg-white text-[#101A28] hover:bg-[#EDF1F7]"
            }`}
          >
            {mode === "quadratic" ? "Try O(2ⁿ) Exponential Wall" : "Back to O(n²) vs O(n log n)"}
          </button>
        </div>
      </div>

      {/* Live Animated Server Execution Race Banner */}
      {(raceRunning || raceElapsedSec > 0) && (
        <div className="rounded-lg border border-[#23344A] bg-[#0D1520] p-4 text-white">
          <div className="mb-2.5 flex items-center justify-between text-xs">
            <span className="font-display font-semibold">
              Live Production Request Race (10.0s Timeout Limit)
            </span>
            <span className="font-mono-num text-[#7DD3FC]">
              Clock: {Math.min(10, raceElapsedSec).toFixed(1)}s / 10.0s SLA
            </span>
          </div>
          <div className="space-y-2.5 text-xs">
            <div>
              <div className="mb-1 flex justify-between">
                <span className="text-[#7DD3FC]">
                  {mode === "quadratic" ? "Algo B — O(n log n)" : "Algo B — O(n³)"}
                </span>
                <span className="font-mono-num font-semibold text-[#34D399]">
                  {racePctB >= 100
                    ? `DONE in ${formatDuration(metrics.realB)}`
                    : `${Math.round(racePctB)}%`}
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded bg-[#1E2B3C]">
                <div
                  className="h-full bg-[#10B981] transition-all duration-75"
                  style={{ width: `${racePctB}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between">
                <span className="text-[#FDA29B]">
                  {mode === "quadratic" ? "Algo A — O(n²)" : "Algo A — O(2ⁿ)"}
                </span>
                <span className="font-mono-num font-semibold text-[#F97066]">
                  {aTimedOut
                    ? `504 GATEWAY TIMEOUT (only ${racePctA.toFixed(1)}% done!)`
                    : racePctA >= 100
                    ? `DONE in ${formatDuration(metrics.realA)}`
                    : `${racePctA.toFixed(1)}%`}
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded bg-[#1E2B3C]">
                <div
                  className="h-full bg-[#F04438] transition-all duration-75"
                  style={{ width: `${Math.max(2, racePctA)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Twin Viewports */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#23344A] bg-[#0D1520] text-white">
          <div className="flex items-center justify-between border-b border-[#23344A] bg-[#131F2E] px-3.5 py-2.5">
            <div>
              <h4 className="font-display text-sm font-semibold">
                World A: Your Predicted Scaling
              </h4>
              <p className="text-xs text-[#94A3B8]">
                Expected latency at n = {mode === "quadratic" ? n.toLocaleString() : expN}
              </p>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                isCorrectChoice
                  ? "bg-[#097C52]/25 text-[#6CE9A6]"
                  : "bg-[#D92D20]/25 text-[#FDA29B]"
              }`}
            >
              {isCorrectChoice ? "Asymptotic match" : "Extrapolation error"}
            </span>
          </div>

          <div className="space-y-4 p-4">
            <div className="space-y-3">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-[#FDA29B]">
                    Algorithm A — {mode === "quadratic" ? "O(n²)" : "O(2ⁿ)"} predicted
                  </span>
                  <span className="font-mono-num font-semibold">
                    {formatDuration(metrics.predictedA)}
                  </span>
                </div>
                <div className="h-4 w-full overflow-hidden rounded bg-[#1E2B3C]">
                  <div
                    className="h-full bg-[#F04438] transition-all duration-200"
                    style={{
                      width: `${Math.max(4, (metrics.predictedA / maxBarMental) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-[#7DD3FC]">
                    Algorithm B — {mode === "quadratic" ? "O(n log n)" : "O(n³)"} predicted
                  </span>
                  <span className="font-mono-num font-semibold">
                    {formatDuration(metrics.predictedB)}
                  </span>
                </div>
                <div className="h-4 w-full overflow-hidden rounded bg-[#1E2B3C]">
                  <div
                    className="h-full bg-[#38BDF8] transition-all duration-200"
                    style={{
                      width: `${Math.max(4, (metrics.predictedB / maxBarMental) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-md border border-[#23344A] bg-[#131F2E] p-3 text-xs text-[#CBD5E1]">
              <div className="flex justify-between">
                <span>Operations gap vs. reality for Algo A:</span>
                <span className="font-mono-num font-semibold text-[#FBBF24]">
                  {metrics.realA > metrics.predictedA * 1.15
                    ? `${(metrics.realA / Math.max(1, metrics.predictedA)).toExponential(1)}× underestimated!`
                    : "Aligned with true growth"}
                </span>
              </div>
              <div className="mt-2 flex justify-between border-t border-[#23344A] pt-2">
                <span>Production SLA (10s timeout):</span>
                <span
                  className={`font-mono-num font-semibold ${
                    metrics.realA > 10000 ? "text-[#F97066]" : "text-[#34D399]"
                  }`}
                >
                  {metrics.realA > 10000 ? "REALITY TIMEOUT / CRASH" : "Within SLA"}
                </span>
              </div>
            </div>
          </div>

          <div
            className={`flex min-h-11 items-center gap-2 border-t border-[#23344A] px-3.5 py-2 text-xs ${
              isCorrectChoice
                ? "bg-[#0F2C22] text-[#A7F3D0]"
                : "bg-[#3A1619] text-[#FECDD3]"
            }`}
          >
            {isCorrectChoice ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                <span>Your intuition properly anticipates asymptotic explosion past the crossover point.</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#F97066]" aria-hidden="true" />
                <span>
                  Reality runtime for Algo A: {formatDuration(metrics.realA)} vs. Algo B: {formatDuration(metrics.realB)}.
                </span>
              </>
            )}
          </div>
        </div>

        {/* Right: Real Asymptotic Execution Curve */}
        <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#23344A] bg-[#0D1520] text-white">
          <div className="flex items-center justify-between border-b border-[#23344A] bg-[#131F2E] px-3.5 py-2.5">
            <div>
              <h4 className="font-display text-sm font-semibold">
                World B: Real Execution Growth Curve
              </h4>
              <p className="text-xs text-[#94A3B8]">
                {mode === "quadratic"
                  ? `O(n²) vs O(n log n) with crossover at n ≈ ${metrics.crossoverN.toLocaleString()}`
                  : "Exponential O(2ⁿ) detonates past n = 30"}
              </p>
            </div>
            <span className="rounded-full bg-[#0B5FFF]/25 px-2.5 py-0.5 text-xs font-medium text-[#7DD3FC]">
              Exact operations
            </span>
          </div>

          <div className="p-3.5">
            <svg
              viewBox={`0 0 ${chart.W} ${chart.H}`}
              className="w-full"
              role="img"
              aria-label="Asymptotic runtime curve comparing higher-order growth against efficient scaling"
            >
              <line
                x1={chart.padL}
                y1={chart.padT + chart.plotH}
                x2={chart.W - 16}
                y2={chart.padT + chart.plotH}
                stroke="#475569"
              />
              <path d={chart.pathA} fill="none" stroke="#F04438" strokeWidth={2.5} />
              <path d={chart.pathB} fill="none" stroke="#38BDF8" strokeWidth={2.5} />

              {mode === "quadratic" && (
                <>
                  <line
                    x1={chart.toX(n)}
                    y1={chart.padT}
                    x2={chart.toX(n)}
                    y2={chart.padT + chart.plotH}
                    stroke="#FFFFFF"
                    strokeDasharray="3 3"
                    strokeWidth={1.25}
                  />
                  <circle cx={chart.toX(n)} cy={chart.toY(metrics.realA)} r={4.5} fill="#F04438" stroke="#FFF" strokeWidth={1.2} />
                  <circle cx={chart.toX(n)} cy={chart.toY(metrics.realB)} r={4.5} fill="#38BDF8" stroke="#FFF" strokeWidth={1.2} />
                </>
              )}

              <text x={chart.W - 18} y={chart.toY(timeAMs(150000, cpuBoostA)) + 12} textAnchor="end" fill="#FDA29B" fontSize="10">
                {mode === "quadratic" ? "Algo A: O(n²)" : "Algo A: O(2ⁿ)"}
              </text>
              <text x={chart.W - 18} y={chart.toY(timeBMs(150000)) - 6} textAnchor="end" fill="#7DD3FC" fontSize="10">
                {mode === "quadratic" ? "Algo B: O(n log n)" : "Algo B: O(n³)"}
              </text>
              <text x={chart.padL} y={chart.H - 6} fill="#94A3B8" fontSize="9">
                {mode === "quadratic" ? "1k" : "n=10"}
              </text>
              <text x={chart.toX(100000) - 10} y={chart.H - 6} fill="#CBD5E1" fontSize="9">
                {mode === "quadratic" ? "100k" : "n=32"}
              </text>
              <text x={chart.W - 36} y={chart.H - 6} fill="#94A3B8" fontSize="9">
                {mode === "quadratic" ? "150k" : "n=46"}
              </text>
            </svg>

            <div className="mt-2 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded bg-[#131F2E] px-2.5 py-1.5">
                <div className="text-[#FDA29B]">
                  Real Algo A ({mode === "quadratic" ? "O(n²)" : "O(2ⁿ)"})
                </div>
                <div className="font-mono-num text-sm font-semibold text-white">
                  {formatDuration(metrics.realA)}
                </div>
                <div className="mt-1 h-1.5 w-full rounded bg-[#1E2B3C]">
                  <div
                    className="h-full rounded bg-[#F04438]"
                    style={{ width: `${Math.max(4, (metrics.realA / maxBarReal) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="rounded bg-[#131F2E] px-2.5 py-1.5">
                <div className="text-[#7DD3FC]">
                  Real Algo B ({mode === "quadratic" ? "O(n log n)" : "O(n³)"})
                </div>
                <div className="font-mono-num text-sm font-semibold text-white">
                  {formatDuration(metrics.realB)}
                </div>
                <div className="mt-1 h-1.5 w-full rounded bg-[#1E2B3C]">
                  <div
                    className="h-full rounded bg-[#38BDF8]"
                    style={{ width: `${Math.max(4, (metrics.realB / maxBarReal) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex min-h-11 items-center justify-between border-t border-[#23344A] bg-[#131F2E] px-3.5 py-2 text-xs text-[#CBD5E1]">
            <span>
              {metrics.realA > metrics.realB
                ? `Algo B wins by ${metrics.ratio > 999 ? metrics.ratio.toExponential(1) : metrics.ratio.toFixed(1)}×.`
                : `Below crossover (n < ${metrics.crossoverN.toLocaleString()}): Algo A's tiny overhead still hides its scaling cliff!`}
            </span>
          </div>
        </div>
      </div>

      {/* Hardware Speedup Sandbox Control */}
      {allowExploreControls && (
        <div className="rounded-lg border border-[#D6DFE9] bg-[#F8FAFC] p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-[260px] flex-1">
              <label
                htmlFor="cs-cpu-boost"
                className="flex items-center justify-between text-xs font-medium text-[#43536B]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Cpu className="h-3.5 w-3.5 text-[#0B5FFF]" aria-hidden="true" />
                  Give Algo A an unfair hardware speedup (can faster CPUs beat asymptotics?)
                </span>
                <span className="font-mono-num font-semibold text-[#101A28]">
                  {cpuBoostA}× faster CPU
                </span>
              </label>
              <input
                id="cs-cpu-boost"
                type="range"
                min={1}
                max={10}
                step={1}
                value={cpuBoostA}
                onChange={(e) => {
                  setCpuBoostA(Number(e.target.value));
                  onParameterInteract?.();
                }}
                className="range-calibration mt-1.5 w-full"
              />
            </div>
            <div className="text-xs text-[#43536B]">
              {mode === "quadratic" ? (
                <>
                  New crossover point:{" "}
                  <strong className="font-mono-num text-[#101A28]">
                    n ≈ {metrics.crossoverN.toLocaleString()}
                  </strong>
                </>
              ) : (
                <>10× faster CPU only buys +3.3 extra items on O(2ⁿ)!</>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
