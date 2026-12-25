"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Play, Pause, RotateCcw, AlertTriangle, CheckCircle2 } from "lucide-react";

interface CalculusDualSimProps {
  choiceId: string;
  allowExploreControls: boolean;
  onParameterInteract?: () => void;
}

// Smooth rate curve r(t) over t in [0, 10]
// Peak near t = 2.5 (+20 kL/h), zero crossing cleanly at t = 6.0, negative draining for t in (6, 10]
function rateFn(t: number, scale: number): number {
  if (t <= 6) {
    // Positive arch peaking near t = 2.5, crossing 0 at t = 6
    return scale * 20 * Math.sin((Math.PI * t) / 6) * (1 + 0.18 * Math.cos((Math.PI * t) / 6));
  }
  // Negative drain from t = 6 to 10
  return -scale * 16 * Math.sin((Math.PI * (t - 6)) / 4);
}

// Exact numerical integration from 0 to t
function trueVolumeAt(t: number, scale: number): number {
  const steps = 120;
  const dt = t / steps;
  let sum = 0;
  for (let i = 0; i < steps; i++) {
    const u = (i + 0.5) * dt;
    sum += rateFn(u, scale) * dt;
  }
  return 40 + sum;
}

// Counterfactual mental-model tank height
function mentalModelVolumeAt(t: number, choiceId: string, scale: number): number {
  if (choiceId === "zero-crossing") {
    return trueVolumeAt(t, scale);
  }
  if (choiceId === "peak-rate") {
    // Student conflates volume directly with rate height (peaks at t=2.5, drops after 2.5!)
    return 40 + rateFn(t, scale) * 3.8;
  }
  if (choiceId === "steepest-drop") {
    // Peaks falsely at t=4.2 then drops
    const v42 = trueVolumeAt(4.2, scale);
    if (t <= 4.2) return trueVolumeAt(t, scale);
    return Math.max(20, v42 - (t - 4.2) * 14 * scale);
  }
  // end-time: integrates |r(t)| ignoring sign
  const steps = 120;
  const dt = t / steps;
  let sum = 0;
  for (let i = 0; i < steps; i++) {
    const u = (i + 0.5) * dt;
    sum += Math.abs(rateFn(u, scale)) * dt;
  }
  return 40 + sum;
}

export function CalculusDualSim({
  choiceId,
  allowExploreControls,
  onParameterInteract,
}: CalculusDualSimProps) {
  const [t, setT] = useState(3.8);
  const [scale, setScale] = useState(1.0);
  const [isPlaying, setIsPlaying] = useState(true);

  const isCorrectChoice = choiceId === "zero-crossing";

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setT((prev) => {
        if (prev >= 10) {
          setIsPlaying(false);
          return 10;
        }
        return Number(Math.min(10, prev + 0.08).toFixed(2));
      });
    }, 45);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const currentRate = rateFn(t, scale);
  const realVol = trueVolumeAt(t, scale);
  const mentalVol = mentalModelVolumeAt(t, choiceId, scale);

  // Detect live physical contradiction
  const prevMentalVol = mentalModelVolumeAt(Math.max(0, t - 0.15), choiceId, scale);
  const mentalSlope = (mentalVol - prevMentalVol) / 0.15;

  let contradiction: string | null = null;
  if (!isCorrectChoice) {
    if (currentRate > 0.8 && mentalSlope < -0.5) {
      contradiction = `Contradiction at t=${t.toFixed(1)}h: Pipe is pouring +${currentRate.toFixed(1)} kL/h IN, yet your tank is losing water!`;
    } else if (currentRate < -0.8 && mentalSlope > 0.5) {
      contradiction = `Contradiction at t=${t.toFixed(1)}h: Pipe is draining ${currentRate.toFixed(1)} kL/h OUT, yet your tank keeps filling!`;
    }
  }

  // Precompute SVG curve paths
  const chartData = useMemo(() => {
    const W = 440;
    const H = 190;
    const padL = 36;
    const padR = 14;
    const padT = 16;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const zeroY = padT + plotH * 0.58; // +26 at top, -18 at bottom
    const yScale = (plotH * 0.58) / 28;

    const toX = (time: number) => padL + (time / 10) * plotW;
    const toY = (r: number) => zeroY - r * yScale;

    const samples = 100;
    const pts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const u = (i / samples) * 10;
      pts.push(`${toX(u).toFixed(1)},${toY(rateFn(u, scale)).toFixed(1)}`);
    }

    // Positive shaded polygon up to min(t, 6)
    const posEnd = Math.min(t, 6);
    const posPts: string[] = [`${toX(0).toFixed(1)},${zeroY.toFixed(1)}`];
    for (let i = 0; i <= 40; i++) {
      const u = (i / 40) * posEnd;
      posPts.push(`${toX(u).toFixed(1)},${toY(rateFn(u, scale)).toFixed(1)}`);
    }
    posPts.push(`${toX(posEnd).toFixed(1)},${zeroY.toFixed(1)}`);

    // Negative shaded polygon from 6 to t (if t > 6)
    const negPts: string[] = [];
    if (t > 6) {
      negPts.push(`${toX(6).toFixed(1)},${zeroY.toFixed(1)}`);
      for (let i = 0; i <= 30; i++) {
        const u = 6 + (i / 30) * (t - 6);
        negPts.push(`${toX(u).toFixed(1)},${toY(rateFn(u, scale)).toFixed(1)}`);
      }
      negPts.push(`${toX(t).toFixed(1)},${zeroY.toFixed(1)}`);
    }

    return {
      W,
      H,
      padL,
      plotW,
      zeroY,
      toX,
      toY,
      curvePath: `M ${pts.join(" L ")}`,
      posArea: posPts.join(" "),
      negArea: negPts.join(" "),
    };
  }, [t, scale]);

  const maxTankCap = 175;
  const realFillPct = Math.min(100, Math.max(5, (realVol / maxTankCap) * 100));
  const mentalFillPct = Math.min(100, Math.max(5, (mentalVol / maxTankCap) * 100));

  return (
    <div className="space-y-4">
      {/* Shared Time Scrub Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#D6DFE9] bg-white px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => {
            if (t >= 10) setT(0);
            setIsPlaying((p) => !p);
          }}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-[#101A28] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#1E2E45]"
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" />
              Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              Play time
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            setT(0);
            setIsPlaying(true);
          }}
          className="inline-flex min-h-9 items-center gap-1 rounded-md border border-[#D6DFE9] px-2.5 py-1.5 text-xs font-medium text-[#101A28] hover:bg-[#EDF1F7]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          t = 0
        </button>

        <div className="min-w-[200px] flex-1">
          <label
            htmlFor="calc-time-scrub"
            className="flex justify-between text-xs font-medium text-[#43536B]"
          >
            <span>Scrub time t (watch t = 2.5h → 6.0h carefully!)</span>
            <span className="font-mono-num font-semibold text-[#101A28]">
              t = {t.toFixed(1)} h | r(t) = {currentRate >= 0 ? "+" : ""}
              {currentRate.toFixed(1)} kL/h
            </span>
          </label>
          <input
            id="calc-time-scrub"
            type="range"
            min={0}
            max={10}
            step={0.1}
            value={t}
            onChange={(e) => {
              setIsPlaying(false);
              setT(Number(e.target.value));
              onParameterInteract?.();
            }}
            className="mt-1 w-full"
          />
        </div>
      </div>

      {/* Twin Viewports */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left: Mental Model Tank */}
        <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#23344A] bg-[#0D1520] text-white">
          <div className="flex items-center justify-between border-b border-[#23344A] bg-[#131F2E] px-3.5 py-2.5">
            <div>
              <h4 className="font-display text-sm font-semibold">
                World A: Your Mental Model Tank
              </h4>
              <p className="text-xs text-[#94A3B8]">
                Water level driven by your predicted peak rule
              </p>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                isCorrectChoice
                  ? "bg-[#097C52]/25 text-[#6CE9A6]"
                  : "bg-[#D92D20]/25 text-[#FDA29B]"
              }`}
            >
              {isCorrectChoice ? "Consistent" : "Counterfactual"}
            </span>
          </div>

          <div className="grid grid-cols-[120px_1fr] items-center gap-4 p-4">
            {/* Tank visualization */}
            <div className="flex flex-col items-center">
              <div className="mb-1.5 font-mono-num text-xs text-[#94A3B8]">
                Pipe: {currentRate >= 0 ? "IN +" : "OUT "}
                {currentRate.toFixed(1)}
              </div>
              <div className="relative h-40 w-24 overflow-hidden rounded-b-lg border-2 border-[#475569] bg-[#111C2B]">
                {/* Animated water fill */}
                <div
                  className={`absolute right-0 bottom-0 left-0 transition-all duration-150 ${
                    contradiction ? "bg-[#F04438]/75" : "bg-[#F59E0B]/70"
                  }`}
                  style={{ height: `${mentalFillPct}%` }}
                />
                <div className="relative z-10 flex h-full items-center justify-center font-mono-num text-sm font-bold text-white drop-shadow">
                  {mentalVol.toFixed(0)} kL
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs text-[#CBD5E1]">
              <div className="rounded bg-[#131F2E] p-3">
                <div className="text-[#94A3B8]">Current Flow Pipe Status</div>
                <div
                  className={`font-mono-num mt-1 text-base font-semibold ${
                    currentRate >= 0 ? "text-[#34D399]" : "text-[#F97066]"
                  }`}
                >
                  {currentRate >= 0 ? "FILLING" : "DRAINING"} ({currentRate >= 0 ? "+" : ""}
                  {currentRate.toFixed(1)} kL/h)
                </div>
              </div>
              <div className="rounded bg-[#131F2E] p-3">
                <div className="text-[#94A3B8]">Your Predicted Tank Trend</div>
                <div className="font-mono-num mt-1 text-sm font-semibold text-white">
                  {mentalSlope > 0.3
                    ? "Rising ↑"
                    : mentalSlope < -0.3
                    ? "Falling ↓"
                    : "Flat / Peak"}
                </div>
              </div>
            </div>
          </div>

          <div
            role="status"
            aria-live="polite"
            className={`flex min-h-11 items-center gap-2 border-t border-[#23344A] px-3.5 py-2 text-xs ${
              contradiction
                ? "bg-[#3A1619] text-[#FECDD3]"
                : isCorrectChoice
                ? "bg-[#0F2C22] text-[#A7F3D0]"
                : "bg-[#131F2E] text-[#94A3B8]"
            }`}
          >
            {contradiction ? (
              <>
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#F97066]" aria-hidden="true" />
                <span>{contradiction}</span>
              </>
            ) : isCorrectChoice ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                <span>Your tank obeys conservation of water: it rises whenever r(t) &gt; 0.</span>
              </>
            ) : (
              <span>Scrub t between 2.5 h and 6.0 h to expose the contradiction.</span>
            )}
          </div>
        </div>

        {/* Right: Reality Rate Graph + True Integral Tank */}
        <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#23344A] bg-[#0D1520] text-white">
          <div className="flex items-center justify-between border-b border-[#23344A] bg-[#131F2E] px-3.5 py-2.5">
            <div>
              <h4 className="font-display text-sm font-semibold">
                World B: True Rate Graph &amp; Integral Tank
              </h4>
              <p className="text-xs text-[#94A3B8]">
                Shaded area = exact water added / removed
              </p>
            </div>
            <span className="rounded-full bg-[#0B5FFF]/25 px-2.5 py-0.5 text-xs font-medium text-[#7DD3FC]">
              V(t) = {realVol.toFixed(1)} kL
            </span>
          </div>

          <div className="grid grid-cols-[1fr_92px] items-center gap-3 p-3.5">
            <svg
              viewBox={`0 0 ${chartData.W} ${chartData.H}`}
              className="w-full"
              role="img"
              aria-label="Rate of flow graph r(t) over 10 hours with shaded positive and negative integral areas"
            >
              {/* Zero line */}
              <line
                x1={chartData.padL}
                y1={chartData.zeroY}
                x2={chartData.W - 14}
                y2={chartData.zeroY}
                stroke="#64748B"
                strokeWidth={1.2}
              />
              {/* Positive & negative areas */}
              <polygon points={chartData.posArea} fill="rgba(56, 189, 248, 0.28)" />
              {chartData.negArea && (
                <polygon points={chartData.negArea} fill="rgba(240, 68, 56, 0.3)" />
              )}
              {/* Curve */}
              <path
                d={chartData.curvePath}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={2.5}
              />
              {/* Peak marker (t=2.5) and Zero crossing marker (t=6) */}
              <circle
                cx={chartData.toX(2.5)}
                cy={chartData.toY(rateFn(2.5, scale))}
                r={3.5}
                fill="#F59E0B"
              />
              <text
                x={chartData.toX(2.5)}
                y={chartData.toY(rateFn(2.5, scale)) - 7}
                textAnchor="middle"
                fill="#FCD34D"
                fontSize="9"
              >
                Peak Rate (2.5h)
              </text>
              <circle cx={chartData.toX(6)} cy={chartData.zeroY} r={4} fill="#34D399" />
              <text
                x={chartData.toX(6) + 2}
                y={chartData.zeroY - 8}
                fill="#6EE7B7"
                fontSize="9"
              >
                Max Vol (6.0h)
              </text>
              {/* Current scrub line */}
              <line
                x1={chartData.toX(t)}
                y1={12}
                x2={chartData.toX(t)}
                y2={chartData.H - 22}
                stroke="#FFFFFF"
                strokeWidth={1.5}
                strokeDasharray="3 3"
              />
              <circle
                cx={chartData.toX(t)}
                cy={chartData.toY(currentRate)}
                r={4.5}
                fill="#FFFFFF"
              />
              {/* Axis labels */}
              <text x={8} y={chartData.zeroY + 3} fill="#94A3B8" fontSize="9">
                0
              </text>
              <text x={chartData.toX(0)} y={chartData.H - 6} fill="#94A3B8" fontSize="9">
                0h
              </text>
              <text x={chartData.toX(6) - 8} y={chartData.H - 6} fill="#6EE7B7" fontSize="9">
                6h
              </text>
              <text x={chartData.toX(10) - 16} y={chartData.H - 6} fill="#94A3B8" fontSize="9">
                10h
              </text>
            </svg>

            {/* True reservoir cylinder */}
            <div className="flex flex-col items-center">
              <div className="mb-1 font-mono-num text-[11px] text-[#7DD3FC]">
                True Tank
              </div>
              <div className="relative h-36 w-20 overflow-hidden rounded-b-lg border-2 border-[#38BDF8]/60 bg-[#111C2B]">
                <div
                  className="absolute right-0 bottom-0 left-0 bg-[#0B5FFF]/80 transition-all duration-150"
                  style={{ height: `${realFillPct}%` }}
                />
                <div className="relative z-10 flex h-full items-center justify-center font-mono-num text-xs font-bold text-white">
                  {realVol.toFixed(0)} kL
                </div>
              </div>
            </div>
          </div>

          <div className="flex min-h-11 items-center justify-between border-t border-[#23344A] bg-[#131F2E] px-3.5 py-2 text-xs text-[#CBD5E1]">
            <span>
              True maximum volume is{" "}
              <strong className="font-mono-num text-[#34D399]">
                {trueVolumeAt(6, scale).toFixed(1)} kL
              </strong>{" "}
              at <strong className="font-mono-num text-white">t = 6.0 h</strong>.
            </span>
          </div>
        </div>
      </div>

      {/* Explore parameter controls */}
      {allowExploreControls && (
        <div className="rounded-lg border border-[#D6DFE9] bg-[#F8FAFC] p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-[220px] flex-1">
              <label
                htmlFor="calc-scale"
                className="flex justify-between text-xs font-medium text-[#43536B]"
              >
                <span>Flow intensity multiplier (does peak time move?)</span>
                <span className="font-mono-num text-[#101A28]">{scale.toFixed(1)}×</span>
              </label>
              <input
                id="calc-scale"
                type="range"
                min={0.5}
                max={1.6}
                step={0.1}
                value={scale}
                onChange={(e) => {
                  setScale(Number(e.target.value));
                  onParameterInteract?.();
                }}
                className="mt-1.5 w-full"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setT(2.5);
                  onParameterInteract?.();
                }}
                className="rounded-md border border-[#D6DFE9] bg-white px-3 py-1.5 text-xs font-medium text-[#101A28] hover:bg-[#EDF1F7]"
              >
                Jump to Rate Peak (2.5h)
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setT(6.0);
                  onParameterInteract?.();
                }}
                className="rounded-md border border-[#0B5FFF] bg-[#EFF6FF] px-3 py-1.5 text-xs font-medium text-[#0B5FFF] hover:bg-[#DBEAFE]"
              >
                Jump to Max Volume (6.0h)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
