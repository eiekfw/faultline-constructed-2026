export type LabId = "mechanics" | "bayesian" | "calculus" | "complexity";

export type PhaseId = "predict" | "conflict" | "explore" | "verify";

export type CalibrationQuadrant =
  | "illusion"
  | "mastery"
  | "fragile"
  | "uncertain";

export interface PredictionChoice {
  id: string;
  label: string;
  shortTitle: string;
  description: string;
  isCorrect: boolean;
  misconceptionId: string;
  misconceptionName: string;
  faultSummary: string;
  lawViolated: string;
  prevalenceNote: string;
}

export interface CausalConceptLink {
  id: string;
  label: string;
  promptHint: string;
  /** Any group of keywords/phrases where matching >= 1 phrase satisfies this concept link */
  patterns: string[];
}

export interface TransferQuestion {
  scenario: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    explanation: string;
  }[];
}

export interface LabDefinition {
  id: LabId;
  order: number;
  title: string;
  shortTitle: string;
  discipline: string;
  researchCitation: string;
  prevalenceStat: string;
  problemSummary: string;
  predictionQuestion: string;
  predictionContext: string;
  inputKind: "choices" | "probability-slider";
  choices?: PredictionChoice[];
  realityPrincipleTitle: string;
  realityPrincipleFormula: string;
  realityExplanation: string;
  feynmanPrompt: string;
  feynmanSampleStrong: string;
  causalLinks: CausalConceptLink[];
  transferQuestion: TransferQuestion;
}

export interface FeynmanEvaluation {
  matchedIds: string[];
  missingIds: string[];
  scorePercent: number;
  passed: boolean;
  feedback: string;
}

export interface LabAttempt {
  labId: LabId;
  /** Chosen option id (or numeric percentage string for Bayesian) */
  predictionValue: string;
  predictionLabel: string;
  preCorrect: boolean;
  confidence: number; // 0-100
  quadrant: CalibrationQuadrant;
  misconceptionId: string;
  misconceptionName: string;
  lawViolated: string;
  exploredParameters: boolean;
  feynmanText: string;
  feynmanEvaluation: FeynmanEvaluation | null;
  transferAnswerId: string | null;
  postCorrect: boolean | null;
  completedAt: string | null;
}

export interface HakeMetrics {
  attemptedCount: number;
  completedCount: number;
  preScorePercent: number;
  postScorePercent: number;
  /** Hake normalized gain g = (post - pre) / (100 - pre), null if not computable */
  normalizedGain: number | null;
  illusionCount: number;
  resolvedFaultCount: number;
}
