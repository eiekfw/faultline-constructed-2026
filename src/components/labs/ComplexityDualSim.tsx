"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Cpu } from "lucide-react";

interface ComplexityDualSimProps {
  choiceId: string;
  allowExploreControls: boolean;
  onParameterInteract?: () => void;
}

// Calibrated so at n = 1,000:
// Algo A (O(n^2)) = 10 ms  => cA = 10 / (1000^2) = 1e-5 ms
// Algo B (O(n log2 n)) = 40 ms => cB = 40 / (1000 * log2(1000)) ≈ 0.0040137 ms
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
  return `${(s / 60).toFixed(1)} min`;
}

export function ComplexityDualSim({
  choiceId,
  allowExploreControls,
  onParameterInteract,
}: ComplexityDualSimProps) {
  const [n, setN] = useState(100000);
  const [cpuBoostA, setCpuBoostA] = useState(1);

  const isCorrectChoice = choiceId === "quadratic-explosion";

  const metrics = useMemo(() => {
    const realA = timeAMs(n, cpuBoostA);
    const realB = timeBMs(n);
    const ratio = realA / realB;

    // Mental model prediction at n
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

    // Approximate crossover point where A catches up to B (under current cpuBoostA)
    let crossoverN = 1000;
    for (let test = 1000; test <= 250000; test += 500) {
      if (timeAMs(test, cpuBoostA) >= timeBMs(test)) {
        crossoverN = test;
        break;
      }
    }

    return { realA, realB, ratio, predictedA, predictedB, crossoverN };
  }, [n, cpuBoostA, choiceId]);

  // Build SVG scaling chart from n = 1,000 to 150,000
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
      {/* Live Input Scale Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#D6DFE9] bg-white px-3.5 py-2.5">
        <div className="min-w-[240px] flex-1">
          <label
            htmlFor="cs-n-slider"
            className="flex justify-between text-xs font-medium text-[#43536B]"
          >
            <span>Production input size n (drag from 1,000 benchmark up to 150,000)</span>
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
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setN(1000);
              onParameterInteract?.();
            }}
            className="rounded border border-[#D6DFE9] px-2.5 py-1 text-xs font-medium text-[#101A28] hover:bg-[#EDF1F7]"
          >
            n = 1k
          </button>
          <button
            type="button"
            onClick={() => {
              setN(100000);
              onParameterInteract?.();
            }}
            className="rounded border border-[#0B5FFF] bg-[#EFF6FF] px-2.5 py-1 text-xs font-medium text-[#0B5FFF]"
          >
            n = 100k
          </button>
        </div>
      </div>

      {/* Twin Viewports */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left: Mental Model Execution */}
        <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#23344A] bg-[#0D1520] text-white">
          <div className="flex items-center justify-between border-b border-[#23344A] bg-[#131F2E] px-3.5 py-2.5">
            <div>
              <h4 className="font-display text-sm font-semibold">
                World A: Your Predicted Scaling
              </h4>
              <p className="text-xs text-[#94A3B8]">
                Expected latency at n = {n.toLocaleString()}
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
                  <span className="text-[#FDA29B]">Algorithm A — O(n²) predicted</span>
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
                  <span className="text-[#7DD3FC]">Algorithm B — O(n log n) predicted</span>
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
                    ? `${(metrics.realA / Math.max(1, metrics.predictedA)).toFixed(1)}× underestimated!`
                    : "Aligned with true O(n²)"}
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
                <span>Your intuition properly anticipates quadratic explosion past the crossover point.</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#F97066]" aria-hidden="true" />
                <span>
                  At n = {n.toLocaleString()}, Algo A actually takes{" "}
                  {formatDuration(metrics.realA)} ({metrics.ratio >= 1 ? `${metrics.ratio.toFixed(1)}× slower` : `${(1 / metrics.ratio).toFixed(1)}× faster`} than B).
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
                O(n²) vs O(n log n) with crossover at n ≈ {metrics.crossoverN.toLocaleString()}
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
              aria-label="Asymptotic runtime curve comparing O(n squared) against O(n log n)"
            >
              {/* Horizontal baseline */}
              <line
                x1={chart.padL}
                y1={chart.padT + chart.plotH}
                x2={chart.W - 16}
                y2={chart.padT + chart.plotH}
                stroke="#475569"
              />
              {/* Curves */}
              <path d={chart.pathA} fill="none" stroke="#F04438" strokeWidth={2.5} />
              <path d={chart.pathB} fill="none" stroke="#38BDF8" strokeWidth={2.5} />

              {/* Current n marker */}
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

              {/* Labels */}
              <text x={chart.W - 18} y={chart.toY(timeAMs(150000, cpuBoostA)) + 12} textAnchor="end" fill="#FDA29B" fontSize="10">
                Algo A: O(n²)
              </text>
              <text x={chart.W - 18} y={chart.toY(timeBMs(150000)) - 6} textAnchor="end" fill="#7DD3FC" fontSize="10">
                Algo B: O(n log n)
              </text>
              <text x={chart.padL} y={chart.H - 6} fill="#94A3B8" fontSize="9">
                1k
              </text>
              <text x={chart.toX(100000) - 10} y={chart.H - 6} fill="#CBD5E1" fontSize="9">
                100k
              </text>
              <text x={chart.W - 36} y={chart.H - 6} fill="#94A3B8" fontSize="9">
                150k
              </text>
            </svg>

            {/* Real runtime bars */}
            <div className="mt-2 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded bg-[#131F2E] px-2.5 py-1.5">
                <div className="text-[#FDA29B]">Real Algo A (O(n²))</div>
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
                <div className="text-[#7DD3FC]">Real Algo B (O(n log n))</div>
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
                ? `Algo B wins by ${metrics.ratio.toFixed(1)}× at n = ${n.toLocaleString()}.`
                : `Below crossover (n < ${metrics.crossoverN.toLocaleString()}): Algo A's smaller constant factor still hides its O(n²) trap!`}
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
                  Give Algo A an unfair hardware speedup (can faster CPUs beat O(n²)?)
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
              New crossover point:{" "}
              <strong className="font-mono-num text-[#101A28]">
                n ≈ {metrics.crossoverN.toLocaleString()}
              </strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
