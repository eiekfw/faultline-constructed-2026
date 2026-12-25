"use client";

import React, { useEffect, useState } from "react";

export function HeroPreview({ onTryLab }: { onTryLab: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 1.4));
    }, 45);
    return () => window.clearInterval(id);
  }, []);

  // Compute live positions along two trajectories from x=28 to x=352
  const frac = progress / 100;
  const x = 28 + frac * 324;

  // Burn occurs between frac 0.15 and 0.40
  const getRealityY = (f: number) => {
    if (f <= 0.15) return 148;
    if (f <= 0.4) {
      const u = (f - 0.15) / 0.25;
      return 148 - 22 * u * u;
    }
    const after = (f - 0.4) / 0.6;
    return 126 - after * 96; // Straight diagonal line!
  };

  const getFaultY = (f: number) => {
    if (f <= 0.15) return 148;
    if (f <= 0.4) {
      const u = (f - 0.15) / 0.25;
      return 148 - 22 * u * u;
    }
    const after = (f - 0.4) / 0.6;
    // Curves back flat (impetus decay illusion)
    return 126 - 34 * (1 - Math.exp(-3.4 * after));
  };

  const rY = getRealityY(frac);
  const fY = getFaultY(frac);

  // Build path strings
  const realityPts: string[] = [];
  const faultPts: string[] = [];
  for (let i = 0; i <= 50; i++) {
    const f = (i / 50) * frac;
    const px = 28 + f * 324;
    realityPts.push(`${px.toFixed(1)},${getRealityY(f).toFixed(1)}`);
    faultPts.push(`${px.toFixed(1)},${getFaultY(f).toFixed(1)}`);
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#23344A] bg-[#0D1520] text-white shadow-[0_14px_34px_rgba(16,26,40,0.16)]">
      <div className="flex items-center justify-between border-b border-[#23344A] bg-[#131F2E] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#F04438]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#38BDF8]" />
          <span className="font-mono-num text-xs text-[#CBD5E1]">
            Live Preview: Impetus Illusion vs. Newtonian Reality
          </span>
        </div>
        <button
          type="button"
          onClick={onTryLab}
          className="shrink-0 whitespace-nowrap rounded border border-[#334B69] bg-[#1B2B40] px-2.5 py-1 text-xs font-medium text-[#7DD3FC] hover:bg-[#233854] transition-colors"
        >
          Open interactive lab
        </button>
      </div>

      <div className="p-4">
        <svg
          viewBox="0 0 380 180"
          className="w-full"
          role="img"
          aria-label="Animated preview contrasting a curved impetus decay misconception trajectory in red against a straight diagonal Newtonian trajectory in blue"
        >
          {/* Subtle grid */}
          {[40, 80, 120, 160].map((gy) => (
            <line
              key={gy}
              x1={0}
              y1={gy}
              x2={380}
              y2={gy}
              stroke="rgba(148,184,232,0.09)"
            />
          ))}
          {[76, 157, 238, 319].map((gx) => (
            <line
              key={gx}
              x1={gx}
              y1={0}
              x2={gx}
              y2={180}
              stroke="rgba(148,184,232,0.09)"
            />
          ))}

          {/* Burn zone */}
          <rect
            x={76.6}
            y={0}
            width={81}
            height={180}
            fill="rgba(245, 158, 11, 0.08)"
          />
          <line
            x1={76.6}
            y1={0}
            x2={76.6}
            y2={180}
            stroke="rgba(245,158,11,0.35)"
            strokeDasharray="3 3"
          />
          <line
            x1={157.6}
            y1={0}
            x2={157.6}
            y2={180}
            stroke="rgba(245,158,11,0.35)"
            strokeDasharray="3 3"
          />
          <text x={82} y={16} fill="#FBBF24" fontSize="9.5" fontFamily="monospace">
            THRUSTER BURN
          </text>
          <text x={165} y={16} fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
            ZERO NET FORCE (VACUUM)
          </text>

          {/* Divergent fault line between the two probes */}
          {frac > 0.42 && (
            <line
              x1={x}
              y1={rY}
              x2={x}
              y2={fY}
              stroke="#F59E0B"
              strokeWidth={1.25}
              strokeDasharray="3 3"
            />
          )}

          {/* Trails */}
          {faultPts.length > 1 && (
            <path
              d={`M ${faultPts.join(" L ")}`}
              fill="none"
              stroke="#F04438"
              strokeWidth={2.4}
              strokeDasharray="5 3"
            />
          )}
          {realityPts.length > 1 && (
            <path
              d={`M ${realityPts.join(" L ")}`}
              fill="none"
              stroke="#38BDF8"
              strokeWidth={2.6}
            />
          )}

          {/* Moving markers */}
          <circle cx={x} cy={fY} r={5} fill="#F04438" stroke="#FFFFFF" strokeWidth={1.5} />
          <circle cx={x} cy={rY} r={5.5} fill="#38BDF8" stroke="#FFFFFF" strokeWidth={1.5} />

          {/* End labels */}
          <text x={370} y={42} textAnchor="end" fill="#7DD3FC" fontSize="10.5" fontWeight="600">
            Reality (Straight Diagonal)
          </text>
          <text x={370} y={108} textAnchor="end" fill="#FDA29B" fontSize="10.5" fontWeight="600">
            Mental Model (Impetus Decay)
          </text>
        </svg>

        <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[#23344A] pt-3 text-xs">
          <div>
            <div className="text-[#94A3B8]">Traditional Lecture Gain</div>
            <div className="font-mono-num mt-0.5 text-base font-semibold text-[#FDA29B]">
              ⟨g⟩ = 0.23
            </div>
          </div>
          <div>
            <div className="text-[#94A3B8]">Conceptual-Conflict Gain</div>
            <div className="font-mono-num mt-0.5 text-base font-semibold text-[#34D399]">
              ⟨g⟩ = 0.48 (+109%)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
