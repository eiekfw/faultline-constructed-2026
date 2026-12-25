import { getLabById } from "./curriculum";
import type {
  CalibrationQuadrant,
  FeynmanEvaluation,
  HakeMetrics,
  LabAttempt,
  LabId,
} from "./types";

const STORAGE_KEY = "faultline_attempts_v1";

export function classifyCalibration(
  isCorrect: boolean,
  confidence: number
): CalibrationQuadrant {
  const highConfidence = confidence >= 60;
  if (!isCorrect && highConfidence) return "illusion";
  if (isCorrect && highConfidence) return "mastery";
  if (isCorrect && !highConfidence) return "fragile";
  return "uncertain";
}

export function getQuadrantMeta(quadrant: CalibrationQuadrant): {
  title: string;
  badge: string;
  colorClass: string;
  bgClass: string;
  advice: string;
} {
  switch (quadrant) {
    case "illusion":
      return {
        title: "Illusion of Competence",
        badge: "High-Confidence Fault",
        colorClass: "text-[#B42318]",
        bgClass: "bg-[#FEF3F2] border-[#FECDCA]",
        advice:
          "This is the most valuable moment in learning: you felt confident in a flawed intuition. Watching your mental model break makes the correction stick.",
      };
    case "mastery":
      return {
        title: "Calibrated Mastery",
        badge: "Verified Intuition",
        colorClass: "text-[#067647]",
        bgClass: "bg-[#ECFDF3] border-[#ABEFC6]",
        advice:
          "Both your prediction and confidence align with reality. Use the parameter sandbox to stress-test edge cases and teach the mechanism back.",
      };
    case "fragile":
      return {
        title: "Fragile Understanding",
        badge: "Low-Confidence Correct",
        colorClass: "text-[#B54708]",
        bgClass: "bg-[#FFFAEB] border-[#FEDF89]",
        advice:
          "You picked the right outcome, but weren't sure why. Explore the counterfactual contrast so your intuition becomes rock-solid.",
      };
    case "uncertain":
      return {
        title: "Honest Uncertainty",
        badge: "Open Mental Model",
        colorClass: "text-[#1D4ED8]",
        bgClass: "bg-[#EFF6FF] border-[#BFDBFE]",
        advice:
          "Great metacognitive awareness—you knew this intuition was shaky. Now run the dual-world simulation to build a durable mental model from scratch.",
      };
  }
}

export function evaluateFeynman(
  labId: LabId,
  rawText: string
): FeynmanEvaluation {
  const lab = getLabById(labId);
  const normalized = rawText.toLowerCase().replace(/\s+/g, " ").trim();
  const wordCount = normalized ? normalized.split(" ").length : 0;

  if (wordCount < 6) {
    return {
      matchedIds: [],
      missingIds: lab.causalLinks.map((c) => c.id),
      scorePercent: 0,
      passed: false,
      feedback:
        "Write at least one full sentence explaining the cause-and-effect mechanism in your own words.",
    };
  }

  const matchedIds: string[] = [];
  const missingIds: string[] = [];

  for (const link of lab.causalLinks) {
    const matched = link.patterns.some((pattern) =>
      normalized.includes(pattern.toLowerCase())
    );
    if (matched) {
      matchedIds.push(link.id);
    } else {
      missingIds.push(link.id);
    }
  }

  const scorePercent = Math.round(
    (matchedIds.length / lab.causalLinks.length) * 100
  );
  const passed = matchedIds.length >= 2;

  let feedback = "";
  if (matchedIds.length === lab.causalLinks.length) {
    feedback =
      "Complete causal explanation! You connected all three underlying mechanisms clearly.";
  } else if (passed) {
    const missingLink = lab.causalLinks.find((l) => l.id === missingIds[0]);
    feedback = `Strong core grasp (${matchedIds.length}/${lab.causalLinks.length} causal links). To make it airtight, also consider: ${missingLink?.promptHint ?? ""}`;
  } else {
    const firstMissing = lab.causalLinks.find((l) => l.id === missingIds[0]);
    feedback = `Not quite causal yet (${matchedIds.length}/${lab.causalLinks.length} links). Tip: ${firstMissing?.promptHint ?? "Connect the underlying invariant to the outcome."}`;
  }

  return {
    matchedIds,
    missingIds,
    scorePercent,
    passed,
    feedback,
  };
}

export function computeHakeMetrics(
  attempts: Partial<Record<LabId, LabAttempt>>
): HakeMetrics {
  const list = Object.values(attempts).filter((a): a is LabAttempt => Boolean(a));
  const attemptedCount = list.length;
  const completedList = list.filter((a) => a.postCorrect !== null);
  const completedCount = completedList.length;

  const illusionCount = list.filter((a) => a.quadrant === "illusion").length;
  const resolvedFaultCount = completedList.filter(
    (a) => !a.preCorrect && a.postCorrect === true
  ).length;

  if (completedCount === 0) {
    const preOnly =
      attemptedCount > 0
        ? Math.round(
            (list.filter((a) => a.preCorrect).length / attemptedCount) * 100
          )
        : 0;
    return {
      attemptedCount,
      completedCount: 0,
      preScorePercent: preOnly,
      postScorePercent: 0,
      normalizedGain: null,
      illusionCount,
      resolvedFaultCount: 0,
    };
  }

  const preFrac =
    completedList.filter((a) => a.preCorrect).length / completedCount;
  const postFrac =
    completedList.filter((a) => a.postCorrect === true).length / completedCount;

  const preScorePercent = Math.round(preFrac * 100);
  const postScorePercent = Math.round(postFrac * 100);

  // Hake's normalized gain <g> = (post - pre) / (1 - pre)
  const normalizedGain =
    preFrac >= 0.999
      ? postFrac >= 0.999
        ? 1.0
        : 0
      : Number(((postFrac - preFrac) / (1 - preFrac)).toFixed(2));

  return {
    attemptedCount,
    completedCount,
    preScorePercent,
    postScorePercent,
    normalizedGain,
    illusionCount,
    resolvedFaultCount,
  };
}

export function loadStoredAttempts(): Partial<Record<LabId, LabAttempt>> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<Record<LabId, LabAttempt>>;
  } catch {
    return {};
  }
}

export function saveStoredAttempts(
  attempts: Partial<Record<LabId, LabAttempt>>
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts));
  } catch {
    // ignore quota errors
  }
}

export function clearStoredAttempts(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
