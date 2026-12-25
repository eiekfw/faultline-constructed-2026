export type LabId = "mechanics" | "bayesian" | "calculus" | "complexity";

export type PhaseId = "predict" | "conflict" | "explore" | "verify";

export type CalibrationQuadrant =
  | "illusion"
  | "mastery"
  | "fragile"
  | "uncertain";

export interface Point2D {
  x: number;
  y: number;
}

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
  inputKind: "choices" | "probability-slider" | "sketch-trajectory" | "graph-pin";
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
  predictionValue: string;
  predictionLabel: string;
  preCorrect: boolean;
  confidence: number; // 0-100
  quadrant: CalibrationQuadrant;
  misconceptionId: string;
  misconceptionName: string;
  lawViolated: string;
  /** Optional learner-drawn post-cutoff trajectory points (normalized to canvas 460x260) */
  drawnPath?: Point2D[];
  /** Optional learner-pinned time t on the calculus rate graph */
  pinnedTime?: number;
  exploredParameters: boolean;
  feynmanText: string;
  feynmanEvaluation: FeynmanEvaluation | null;
  transferAnswerId: string | null;
  postCorrect: boolean | null;
  postConfidence?: number | null;
  completedAt: string | null;
}

export interface HakeMetrics {
  attemptedCount: number;
  completedCount: number;
  preScorePercent: number;
  postScorePercent: number;
  normalizedGain: number | null;
  illusionCount: number;
  resolvedFaultCount: number;
}

export interface CustomBayesianScenario {
  id: string;
  title: string;
  domain: string;
  entityPlural: string; // e.g., "transactions", "scans", "passengers"
  conditionLabel: string; // e.g., "actually fraudulent", "truly malignant"
  alertLabel: string; // e.g., "flagged as fraud", "flagged positive"
  prevalence: number; // % (0.2 - 30)
  sensitivity: number; // % (50 - 99.9)
  falsePosRate: number; // % (0.2 - 25)
  scenarioPrompt: string;
}
