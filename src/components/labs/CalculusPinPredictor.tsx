"use client";

import React, { useMemo, useRef, useState } from "react";
import { MapPin } from "lucide-react";

interface CalculusPinPredictorProps {
  pinnedTime: number | null;
  onPinChange: (t: number, choiceId: string) => void;
}

function rateFn(t: number): number {
  if (t <= 6) {
    return 20 * Math.sin((Math.PI * t) / 6) * (1 + 0.18 * Math.cos((Math.PI * t) / 6));
  }
  return -16 * Math.sin((Math.PI * (t - 6)) / 4);
}

export function mapPinnedTimeToChoiceId(t: number): string {
  if (t <= 3.4) return "peak-rate";
  if (t < 5.2) return "steepest-drop";
  if (t <= 6.8) return "zero-crossing";
  return "end-time";
}

const PIN_PRESETS = [
  { t: 2.5, label: "Pin t = 2.5 h (Rate peak)" },
  { t: 4.2, label: "Pin t = 4.2 h (Steepest drop)" },
  { t: 6.0, label: "Pin t = 6.0 h (Zero crossing)" },
  { t: 10.0, label: "Pin t = 10.0 h (End of window)" },
];

const W = 640;
const H = 220;
const padL = 52;
const padR = 24;
const padT = 22;
const padB = 34;
const plotW = W - padL - padR;
const plotH = H - padT - padB;
const zeroY = padT + plotH * 0.58;
const yScale = (plotH * 0.58) / 26;

const toX = (t: number) => padL + (t / 10) * plotW;
const toY = (r: number) => zeroY - r * yScale;

export function CalculusPinPredictor({
  pinnedTime,
  onPinChange,
}: CalculusPinPredictorProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoverT, setHoverT] = useState<number | null>(null);

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const u = (i / 100) * 10;
      pts.push(`${toX(u).toFixed(1)},${toY(rateFn(u)).toFixed(1)}`);
    }
    return `M ${pts.join(" L ")}`;
  }, []);

  const clientXToTime = (clientX: number): number => {
    const svg = svgRef.current;
    if (!svg) return 2.5;
    const rect = svg.getBoundingClientRect();
    const xSvg = ((clientX - rect.left) / rect.width) * W;
    const rawT = ((xSvg - padL) / plotW) * 10;
    return Number(Math.max(0.2, Math.min(10, rawT)).toFixed(1));
  };

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const t = clientXToTime(e.clientX);
    onPinChange(t, mapPinnedTimeToChoiceId(t));
  };

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.55fr_1fr]">
      <div className="overflow-hidden rounded-xl border border-[#23344A] bg-[#0D1520]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#23344A] bg-[#131F2E] px-4 py-2.5 text-xs text-white">
          <div className="flex items-center gap-2 font-medium">
            <MapPin className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
            <span>Click directly on the flow-rate graph to pin when the tank is FULLEST</span>
          </div>
          <div className="font-mono-num text-[11px] text-[#7DD3FC]">
            {pinnedTime !== null
              ? `Pinned: t = ${pinnedTime.toFixed(1)} h (r = ${rateFn(pinnedTime) >= 0 ? "+" : ""}${rateFn(pinnedTime).toFixed(1)} kL/h)`
              : hoverT !== null
              ? `Cursor: t = ${hoverT.toFixed(1)} h`
              : "No pin placed yet"}
          </div>
        </div>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          onClick={handleClick}
          onMouseMove={(e) => setHoverT(clientXToTime(e.clientX))}
          onMouseLeave={() => setHoverT(null)}
          className="block w-full cursor-crosshair select-none"
          role="img"
          aria-label="Interactive flow rate curve r(t) over 10 hours. Click anywhere on the graph to pin your predicted maximum reservoir volume time, or use the preset buttons below."
        >
          {/* Grid lines */}
          {[0, 2, 4, 6, 8, 10].map((hr) => (
            <g key={hr}>
              <line
                x1={toX(hr)}
                y1={padT}
                x2={toX(hr)}
                y2={H - padB}
                stroke="rgba(148,184,232,0.10)"
              />
              <text
                x={toX(hr)}
                y={H - 12}
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="11"
                fontFamily="monospace"
              >
                {hr}h
              </text>
            </g>
          ))}

          {/* Zero axis */}
          <line
            x1={padL}
            y1={zeroY}
            x2={W - padR}
            y2={zeroY}
            stroke="#64748B"
            strokeWidth={1.5}
          />
          <text x={10} y={zeroY + 4} fill="#94A3B8" fontSize="10.5" fontFamily="monospace">
            0 kL/h
          </text>
          <text x={10} y={toY(20) + 4} fill="#34D399" fontSize="10.5" fontFamily="monospace">
            +20 IN
          </text>
          <text x={10} y={toY(-16) + 4} fill="#F97066" fontSize="10.5" fontFamily="monospace">
            -16 OUT
          </text>

          {/* Positive & negative hint labels */}
          <text x={toX(3.0)} y={toY(9.5)} textAnchor="middle" fill="#7DD3FC" fontSize="11">
            Positive Inflow Zone (r &gt; 0)
          </text>
          <text x={toX(8.0)} y={toY(-8.5)} textAnchor="middle" fill="#FDA29B" fontSize="11">
            Negative Drain Zone (r &lt; 0)
          </text>

          {/* Main Flow Rate Curve */}
          <path d={curvePath} fill="none" stroke="#38BDF8" strokeWidth={3} />

          {/* Hover ghost crosshair */}
          {hoverT !== null && (
            <line
              x1={toX(hoverT)}
              y1={padT}
              x2={toX(hoverT)}
              y2={H - padB}
              stroke="rgba(255,255,255,0.35)"
              strokeDasharray="3 3"
            />
          )}

          {/* Dropped Learner Pin */}
          {pinnedTime !== null && (
            <g>
              <line
                x1={toX(pinnedTime)}
                y1={padT}
                x2={toX(pinnedTime)}
                y2={H - padB}
                stroke="#F59E0B"
                strokeWidth={2.5}
              />
              <circle
                cx={toX(pinnedTime)}
                cy={toY(rateFn(pinnedTime))}
                r={7}
                fill="#F59E0B"
                stroke="#FFFFFF"
                strokeWidth={2}
              />
              <rect
                x={Math.min(W - 140, Math.max(padL, toX(pinnedTime) - 56))}
                y={padT - 18}
                width={116}
                height={20}
                rx={4}
                fill="#F59E0B"
              />
              <text
                x={Math.min(W - 140, Math.max(padL, toX(pinnedTime) - 56)) + 58}
                y={padT - 4}
                textAnchor="middle"
                fill="#101A28"
                fontSize="10.5"
                fontWeight="700"
                fontFamily="monospace"
              >
                MY PIN: {pinnedTime.toFixed(1)}h
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Accessible Preset Buttons */}
      <div className="space-y-2">
        <div className="text-xs font-medium text-[#5D6E85]">
          Or drop a quick pin on the curve:
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {PIN_PRESETS.map((p) => {
            const active = pinnedTime !== null && Math.abs(pinnedTime - p.t) < 0.25;
            return (
              <button
                key={p.t}
                type="button"
                onClick={() => onPinChange(p.t, mapPinnedTimeToChoiceId(p.t))}
                className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#0B5FFF] bg-[#EFF6FF] text-[#0B5FFF]"
                    : "border-[#D6DFE9] bg-white text-[#101A28] hover:bg-[#F5F7FA]"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
