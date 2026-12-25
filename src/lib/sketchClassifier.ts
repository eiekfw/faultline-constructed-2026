import type { Point2D } from "./types";

// Canonical cutoff point on the 460x260 mechanics canvas:
// Start (38, 205), Burn [1.2s..3.2s], vx=46 px/s, thrust=20 px/s^2
// At t=3.2s: x ≈ 185, y ≈ 165, vx=46, vy=-40 (upward in canvas coords)
export const CUTOFF_ORIGIN: Point2D = { x: 185, y: 165 };

export interface SketchClassification {
  choiceId:
    | "impetus-decay"
    | "force-hijack"
    | "force-equals-velocity"
    | "newtonian-diagonal";
  confidenceHint: string;
  geometricReason: string;
}

/**
 * Classifies a learner's hand-drawn post-cutoff probe trajectory into one of the
 * four canonical Force Concept Inventory mental models using real geometric invariants:
 * - Total displacement length (detects Force = Velocity stall)
 * - Horizontal vs vertical slope ratio (detects Dominant-Force 90° hijack)
 * - Curvature / slope flattening from first half to second half (detects Impetus Decay)
 * - Linearity along upward-right diagonal (detects Newtonian Inertia)
 */
export function classifyDrawnTrajectory(points: Point2D[]): SketchClassification {
  if (points.length < 3) {
    return {
      choiceId: "force-equals-velocity",
      confidenceHint: "Very short post-cutoff path",
      geometricReason:
        "Your sketch stops almost immediately after thruster cutoff, matching the Force = Velocity mental model.",
    };
  }

  const first = points[0];
  const last = points[points.length - 1];
  const dxTotal = last.x - first.x;
  const dyTotal = first.y - last.y; // positive = upward
  const totalLen = Math.hypot(dxTotal, dyTotal);

  if (totalLen < 42) {
    return {
      choiceId: "force-equals-velocity",
      confidenceHint: `Path length ${Math.round(totalLen)}px (stalled)`,
      geometricReason:
        "Your drawn trajectory comes to a halt right after cutoff—treating force as required to maintain velocity.",
    };
  }

  // Steep upward override (dx tiny compared to upward dy)
  if (dyTotal > 45 && Math.abs(dxTotal) < dyTotal * 0.42) {
    return {
      choiceId: "force-hijack",
      confidenceHint: `Steep heading (${Math.round((Math.atan2(dyTotal, Math.max(1, dxTotal)) * 180) / Math.PI)}°)`,
      geometricReason:
        "Your drawn path climbs almost vertically, erasing the probe's prior horizontal momentum.",
    };
  }

  // Compare slope of first third vs last third to detect impetus flattening / curving down
  const idxA = Math.max(1, Math.floor(points.length * 0.35));
  const idxB = Math.max(idxA + 1, Math.floor(points.length * 0.65));

  const mid1 = points[idxA];
  const mid2 = points[idxB];

  const slopeEarly = (first.y - mid1.y) / Math.max(8, mid1.x - first.x);
  const slopeLate = (mid2.y - last.y) / Math.max(8, last.x - mid2.x);
  const slopeDrop = slopeEarly - slopeLate;

  // Also check if overall line bends downward or flattens strongly
  if (dyTotal < 18 || (slopeEarly > 0.25 && slopeDrop > 0.32) || slopeLate < 0.18) {
    return {
      choiceId: "impetus-decay",
      confidenceHint: `Slope flattened (${slopeEarly.toFixed(2)} → ${slopeLate.toFixed(2)})`,
      geometricReason:
        "Your drawn path rises at first and then bends back toward horizontal—classic Impetus Decay.",
    };
  }

  return {
    choiceId: "newtonian-diagonal",
    confidenceHint: `Linear diagonal (slope ≈ ${(dyTotal / Math.max(1, dxTotal)).toFixed(2)})`,
    geometricReason:
      "Your drawn trajectory continues straight along a constant upward-right diagonal—matching Newton's First Law!",
  };
}

/** Generate clean canonical preset point arrays for accessible / 1-click sketching */
export function generatePresetSketch(
  choiceId:
    | "impetus-decay"
    | "force-hijack"
    | "force-equals-velocity"
    | "newtonian-diagonal"
): Point2D[] {
  const pts: Point2D[] = [];
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    if (choiceId === "impetus-decay") {
      const x = CUTOFF_ORIGIN.x + u * 210;
      const y = CUTOFF_ORIGIN.y - 48 * (1 - Math.exp(-3.4 * u));
      pts.push({ x, y });
    } else if (choiceId === "force-hijack") {
      const x = CUTOFF_ORIGIN.x + u * 10;
      const y = CUTOFF_ORIGIN.y - u * 128;
      pts.push({ x, y });
    } else if (choiceId === "force-equals-velocity") {
      const x = CUTOFF_ORIGIN.x + 28 * (1 - Math.exp(-4 * u));
      const y = CUTOFF_ORIGIN.y - 22 * (1 - Math.exp(-4 * u));
      pts.push({ x, y });
    } else {
      const x = CUTOFF_ORIGIN.x + u * 185;
      const y = CUTOFF_ORIGIN.y - u * 136;
      pts.push({ x, y });
    }
  }
  return pts;
}
