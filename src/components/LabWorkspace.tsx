"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { classifyBayesianPrediction } from "@/lib/curriculum";
import {
  classifyCalibration,
  evaluateFeynman,
  getQuadrantMeta,
} from "@/lib/diagnostics";
import { generatePresetSketch } from "@/lib/sketchClassifier";
import { playStepClick, playVerifiedChord } from "@/lib/sound";
import type {
  FeynmanEvaluation,
  LabAttempt,
  LabDefinition,
  PhaseId,
  Point2D,
} from "@/lib/types";
import { MechanicsDualSim } from "./labs/MechanicsDualSim";
import { BayesianDualSim } from "./labs/BayesianDualSim";
import { CalculusDualSim } from "./labs/CalculusDualSim";
import { ComplexityDualSim } from "./labs/ComplexityDualSim";
import { TrajectorySketchPad } from "./labs/TrajectorySketchPad";
import {
  CalculusPinPredictor,
  mapPinnedTimeToChoiceId,
} from "./labs/CalculusPinPredictor";

interface LabWorkspaceProps {
  lab: LabDefinition;
  existingAttempt?: LabAttempt;
  soundEnabled?: boolean;
  onSaveAttempt: (attempt: LabAttempt) => void;
  onGoNextLab: () => void;
  onOpenReport: () => void;
  isLastLab: boolean;
}

const PHASES: { id: PhaseId; num: number; label: string }[] = [
  { id: "predict", num: 1, label: "Predict & confidence" },
  { id: "conflict", num: 2, label: "Dual-world conflict" },
  { id: "explore", num: 3, label: "Explore parameters" },
  { id: "verify", num: 4, label: "Feynman & transfer" },
];

export function LabWorkspace({
  lab,
  existingAttempt,
  soundEnabled = false,
  onSaveAttempt,
  onGoNextLab,
  onOpenReport,
  isLastLab,
}: LabWorkspaceProps) {
  const [phase, setPhase] = useState<PhaseId>(
    existingAttempt
      ? existingAttempt.postCorrect !== null
        ? "verify"
        : "conflict"
      : "predict"
  );
  const [selectedChoiceId, setSelectedChoiceId] = useState<string>(
    existingAttempt?.predictionValue ?? ""
  );
  const [drawnPath, setDrawnPath] = useState<Point2D[]>(
    existingAttempt?.drawnPath ?? []
  );
  const [pinnedTime, setPinnedTime] = useState<number | null>(
    existingAttempt?.pinnedTime ?? null
  );
  const [bayesPrediction, setBayesPrediction] = useState<number>(
    lab.id === "bayesian" && existingAttempt
      ? Number(existingAttempt.predictionValue) || 85
      : 85
  );
  const [confidence, setConfidence] = useState<number>(
    existingAttempt?.confidence ?? 75
  );
  const [postConfidence, setPostConfidence] = useState<number>(
    existingAttempt?.postConfidence ?? 90
  );
  const [feynmanText, setFeynmanText] = useState<string>(
    existingAttempt?.feynmanText ?? ""
  );
  const [feynmanEval, setFeynmanEval] = useState<FeynmanEvaluation | null>(
    existingAttempt?.feynmanEvaluation ?? null
  );
  const [transferAnswerId, setTransferAnswerId] = useState<string | null>(
    existingAttempt?.transferAnswerId ?? null
  );
  const [exploredParams, setExploredParams] = useState<boolean>(
    existingAttempt?.exploredParameters ?? false
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const activeChoiceMeta = (() => {
    if (lab.id === "bayesian") {
      return classifyBayesianPrediction(bayesPrediction).choice;
    }
    return lab.choices?.find((c) => c.id === selectedChoiceId) ?? null;
  })();

  const handleLockPrediction = (
    overrideChoiceId?: string,
    overrideConfidence?: number,
    overrideDrawnPath?: Point2D[],
    overridePinnedTime?: number
  ) => {
    const conf = overrideConfidence ?? confidence;
    if (lab.inputKind !== "probability-slider") {
      const targetId = overrideChoiceId ?? selectedChoiceId;
      const choice = lab.choices?.find((c) => c.id === targetId);
      if (!choice) {
        setValidationError(
          lab.inputKind === "sketch-trajectory"
            ? "Sketch a trajectory on the canvas (or pick a preset) before running the simulation."
            : lab.inputKind === "graph-pin"
            ? "Click on the flow-rate graph (or pick a quick pin) before running the simulation."
            : "Select one prediction before launching the simulation."
        );
        return;
      }
      setValidationError(null);
      setSelectedChoiceId(targetId);
      setConfidence(conf);

      const finalDrawn = overrideDrawnPath ?? drawnPath;
      const finalPin = overridePinnedTime ?? pinnedTime ?? undefined;
      if (overrideDrawnPath) setDrawnPath(overrideDrawnPath);
      if (overridePinnedTime !== undefined) setPinnedTime(overridePinnedTime);

      const quadrant = classifyCalibration(choice.isCorrect, conf);
      const attempt: LabAttempt = {
        labId: lab.id,
        predictionValue: choice.id,
        predictionLabel: choice.shortTitle,
        preCorrect: choice.isCorrect,
        confidence: conf,
        quadrant,
        misconceptionId: choice.misconceptionId,
        misconceptionName: choice.misconceptionName,
        lawViolated: choice.lawViolated,
        drawnPath: finalDrawn.length > 1 ? finalDrawn : undefined,
        pinnedTime: finalPin,
        exploredParameters: exploredParams,
        feynmanText,
        feynmanEvaluation: feynmanEval,
        transferAnswerId,
        postCorrect: existingAttempt?.postCorrect ?? null,
        postConfidence: existingAttempt?.postConfidence ?? null,
        completedAt: existingAttempt?.completedAt ?? null,
      };
      playStepClick(soundEnabled);
      onSaveAttempt(attempt);
      setPhase("conflict");
    } else {
      const val = overrideChoiceId ? Number(overrideChoiceId) : bayesPrediction;
      setBayesPrediction(val);
      setConfidence(conf);
      const { isCorrect, choice } = classifyBayesianPrediction(val);
      const quadrant = classifyCalibration(isCorrect, conf);
      const attempt: LabAttempt = {
        labId: lab.id,
        predictionValue: String(val),
        predictionLabel: `${val}% (${choice.shortTitle})`,
        preCorrect: isCorrect,
        confidence: conf,
        quadrant,
        misconceptionId: choice.misconceptionId,
        misconceptionName: choice.misconceptionName,
        lawViolated: choice.lawViolated,
        exploredParameters: exploredParams,
        feynmanText,
        feynmanEvaluation: feynmanEval,
        transferAnswerId,
        postCorrect: existingAttempt?.postCorrect ?? null,
        postConfidence: existingAttempt?.postConfidence ?? null,
        completedAt: existingAttempt?.completedAt ?? null,
      };
      playStepClick(soundEnabled);
      onSaveAttempt(attempt);
      setPhase("conflict");
    }
  };

  const handleLoadClassicMisconception = () => {
    if (lab.id === "mechanics") {
      handleLockPrediction(
        "impetus-decay",
        85,
        generatePresetSketch("impetus-decay")
      );
    } else if (lab.id === "bayesian") {
      handleLockPrediction("90", 88);
    } else if (lab.id === "calculus") {
      handleLockPrediction(mapPinnedTimeToChoiceId(2.5), 82, undefined, 2.5);
    } else if (lab.id === "complexity") {
      handleLockPrediction("linear-extrapolation", 80);
    }
  };

  const handleMarkExplored = () => {
    if (!exploredParams && existingAttempt) {
      setExploredParams(true);
      onSaveAttempt({ ...existingAttempt, exploredParameters: true });
    }
  };

  const handleCheckFeynman = (textOverride?: string) => {
    const text = textOverride ?? feynmanText;
    const result = evaluateFeynman(lab.id, text);
    setFeynmanEval(result);
    if (result.passed) {
      playVerifiedChord(soundEnabled);
    }
    if (existingAttempt) {
      onSaveAttempt({
        ...existingAttempt,
        feynmanText: text,
        feynmanEvaluation: result,
      });
    }
  };

  const handleSelectTransfer = (optionId: string) => {
    const option = lab.transferQuestion.options.find((o) => o.id === optionId);
    if (!option || !existingAttempt) return;
    setTransferAnswerId(optionId);
    if (option.isCorrect) {
      playVerifiedChord(soundEnabled);
    }
    onSaveAttempt({
      ...existingAttempt,
      transferAnswerId: optionId,
      postCorrect: option.isCorrect,
      postConfidence,
      completedAt: new Date().toISOString(),
    });
  };

  const locked = Boolean(existingAttempt);
  const quadrantMeta = existingAttempt
    ? getQuadrantMeta(existingAttempt.quadrant)
    : null;

  return (
    <section className="space-y-6" aria-labelledby="lab-title">
      {/* Lab Header Card */}
      <div className="rounded-xl border border-[#D6DFE9] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#43536B]">
              <span className="rounded bg-[#EDF1F7] px-2 py-0.5 text-[#101A28]">
                Lab {lab.order} of 4
              </span>
              <span>{lab.discipline}</span>
              <span className="text-[#94A3B8]">/</span>
              <span className="text-[#0B5FFF]">{lab.prevalenceStat}</span>
            </div>
            <h2
              id="lab-title"
              className="font-display mt-2 text-2xl font-bold tracking-tight text-[#101A28] sm:text-3xl"
            >
              {lab.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#43536B]">
              {lab.problemSummary}
            </p>
          </div>
          <div className="rounded-lg border border-[#D6DFE9] bg-[#F8FAFC] px-3 py-2 text-xs text-[#43536B]">
            <div className="flex items-center gap-1.5 font-medium text-[#101A28]">
              <BookOpen className="h-3.5 w-3.5 text-[#0B5FFF]" aria-hidden="true" />
              Research basis
            </div>
            <div className="mt-0.5 max-w-[260px]">{lab.researchCitation}</div>
          </div>
        </div>

        {/* 4-Step Conceptual Change Phase Rail */}
        <ol className="mt-5 grid grid-cols-2 gap-2 border-t border-[#E6ECF3] pt-4 sm:grid-cols-4">
          {PHASES.map((step) => {
            const isCurrent = phase === step.id;
            const isUnlocked = step.id === "predict" || locked;
            const isDone =
              (step.id === "predict" && locked) ||
              (step.id === "conflict" &&
                locked &&
                (phase === "explore" || phase === "verify")) ||
              (step.id === "explore" && exploredParams) ||
              (step.id === "verify" && existingAttempt?.postCorrect === true);

            return (
              <li key={step.id}>
                <button
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => isUnlocked && setPhase(step.id)}
                  className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                    isCurrent
                      ? "border-[#0B5FFF] bg-[#EFF6FF] text-[#0B5FFF]"
                      : isUnlocked
                      ? "border-[#D6DFE9] bg-white text-[#101A28] hover:bg-[#F5F7FA]"
                      : "cursor-not-allowed border-[#E6ECF3] bg-[#F8FAFC] text-[#94A3B8]"
                  }`}
                >
                  <span
                    className={`font-mono-num flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                      isDone
                        ? "bg-[#097C52] text-white"
                        : isCurrent
                        ? "bg-[#0B5FFF] text-white"
                        : "bg-[#E2E8F0] text-[#43536B]"
                    }`}
                  >
                    {isDone ? "✓" : step.num}
                  </span>
                  <span className="truncate">{step.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* PHASE 1: PREDICT & COMMIT */}
      {phase === "predict" && (
        <div className="rounded-xl border border-[#D6DFE9] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#101A28]">
                Step 1: Commit your intuition before running the simulation
              </h3>
              <p className="mt-0.5 text-xs text-[#43536B]">
                Cognitive science shows conceptual change only activates when you commit to a prediction first.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLoadClassicMisconception}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#F59E0B]/50 bg-[#FFFBEB] px-3 py-1.5 text-xs font-medium text-[#92400E] hover:bg-[#FEF3C7] transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Try classic student misconception
            </button>
          </div>

          <div className="mt-4 rounded-lg border border-[#D6DFE9] bg-[#F8FAFC] p-4">
            <p className="text-base font-medium leading-relaxed text-[#101A28]">
              {lab.predictionQuestion}
            </p>
            <p className="mt-1.5 text-xs text-[#5D6E85]">{lab.predictionContext}</p>
          </div>

          {/* Domain-native prediction input: Direct Sketch Canvas, Graph Pin, Slider, or Choices */}
          <div className="mt-4">
            {lab.inputKind === "sketch-trajectory" && (
              <TrajectorySketchPad
                drawnPoints={drawnPath}
                selectedChoiceId={selectedChoiceId}
                onSketchChange={(pts, cid) => {
                  setDrawnPath(pts);
                  setSelectedChoiceId(cid);
                  setValidationError(null);
                }}
              />
            )}

            {lab.inputKind === "graph-pin" && (
              <CalculusPinPredictor
                pinnedTime={pinnedTime}
                onPinChange={(tVal, cid) => {
                  setPinnedTime(tVal);
                  setSelectedChoiceId(cid);
                  setValidationError(null);
                }}
              />
            )}

            {lab.inputKind === "choices" && lab.choices && (
              <fieldset className="space-y-2.5">
                <legend className="sr-only">Choose your predicted outcome</legend>
                {lab.choices.map((choice) => {
                  const selected = selectedChoiceId === choice.id;
                  return (
                    <label
                      key={choice.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors ${
                        selected
                          ? "border-[#0B5FFF] bg-[#EFF6FF]/60"
                          : "border-[#D6DFE9] bg-white hover:border-[#94A3B8]"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`prediction-${lab.id}`}
                        value={choice.id}
                        checked={selected}
                        onChange={() => {
                          setSelectedChoiceId(choice.id);
                          setValidationError(null);
                        }}
                        className="mt-1 h-4 w-4 accent-[#0B5FFF]"
                      />
                      <div>
                        <div className="text-sm font-semibold text-[#101A28]">
                          {choice.label}
                        </div>
                        <div className="mt-0.5 text-xs text-[#5D6E85]">
                          {choice.description}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </fieldset>
            )}

            {lab.inputKind === "probability-slider" && (
              <div className="rounded-lg border border-[#D6DFE9] bg-white p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <label
                    htmlFor="bayes-guess-slider"
                    className="text-sm font-semibold text-[#101A28]"
                  >
                    Your intuitive estimate for P(Actually Sick | Positive Test)
                  </label>
                  <span className="font-mono-num text-3xl font-bold text-[#0B5FFF]">
                    {bayesPrediction}%
                  </span>
                </div>
                <input
                  id="bayes-guess-slider"
                  type="range"
                  min={1}
                  max={99}
                  value={bayesPrediction}
                  onChange={(e) => setBayesPrediction(Number(e.target.value))}
                  className="mt-3 w-full"
                />
                <div className="mt-1.5 flex justify-between font-mono-num text-xs text-[#5D6E85]">
                  <span>1% (Very unlikely)</span>
                  <span>50% (Coin flip)</span>
                  <span>95% (Matches test accuracy)</span>
                </div>
              </div>
            )}
          </div>

          {/* Confidence Calibration Slider */}
          <div className="mt-5 rounded-lg border border-[#D6DFE9] bg-[#F8FAFC] p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="confidence-slider"
                className="text-sm font-medium text-[#101A28]"
              >
                How confident are you in this prediction?
              </label>
              <span className="font-mono-num rounded border border-[#D6DFE9] bg-white px-2.5 py-0.5 text-sm font-semibold text-[#101A28]">
                {confidence}% confident
              </span>
            </div>
            <input
              id="confidence-slider"
              type="range"
              min={10}
              max={100}
              step={5}
              value={confidence}
              onChange={(e) => setConfidence(Number(e.target.value))}
              className="range-calibration mt-2.5 w-full"
            />
            <div className="mt-1 flex justify-between text-xs text-[#5D6E85]">
              <span>10% — Pure guess</span>
              <span>60% — Threshold for high confidence</span>
              <span>100% — Certain</span>
            </div>
          </div>

          {validationError && (
            <p role="alert" className="mt-3 text-sm font-medium text-[#D92D20]">
              {validationError}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#5D6E85]">
              No grade penalty — wrong mental models generate the richest counterfactual simulations.
            </p>
            <button
              type="button"
              onClick={() => handleLockPrediction()}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#0B5FFF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004AD9] transition-colors"
            >
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              Run Dual-World Simulation
            </button>
          </div>
        </div>
      )}

      {/* PHASE 2 & 3: DUAL-WORLD CONFLICT & SANDBOX EXPLORATION */}
      {(phase === "conflict" || phase === "explore") &&
        existingAttempt &&
        activeChoiceMeta && (
          <div className="space-y-5">
            {quadrantMeta && (
              <div className={`rounded-xl border p-4 sm:p-5 ${quadrantMeta.bgClass}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`font-display text-base font-bold ${quadrantMeta.colorClass}`}
                      >
                        {quadrantMeta.title}
                      </span>
                      <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-medium text-[#101A28]">
                        Diagnosed: {existingAttempt.misconceptionName}
                      </span>
                      <span className="font-mono-num rounded-full bg-white/80 px-2.5 py-0.5 text-xs text-[#43536B]">
                        Confidence: {existingAttempt.confidence}%
                      </span>
                    </div>
                    <p className="text-sm text-[#101A28]">{activeChoiceMeta.faultSummary}</p>
                    <p className="text-xs text-[#43536B]">{quadrantMeta.advice}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPhase("predict")}
                    className="shrink-0 rounded-md border border-[#D6DFE9] bg-white px-3 py-1.5 text-xs font-medium text-[#101A28] hover:bg-[#F5F7FA]"
                  >
                    Change prediction
                  </button>
                </div>
                {!existingAttempt.preCorrect && (
                  <div className="mt-3 flex items-center gap-2 border-t border-black/10 pt-2.5 text-xs font-medium text-[#B42318]">
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Law violated: {existingAttempt.lawViolated}</span>
                  </div>
                )}
              </div>
            )}

            <div className="rounded-xl border border-[#D6DFE9] bg-white p-4 sm:p-5">
              {lab.id === "mechanics" && (
                <MechanicsDualSim
                  choiceId={existingAttempt.predictionValue}
                  drawnPath={existingAttempt.drawnPath}
                  soundEnabled={soundEnabled}
                  allowExploreControls={phase === "explore"}
                  onParameterInteract={handleMarkExplored}
                />
              )}
              {lab.id === "bayesian" && (
                <BayesianDualSim
                  predictedPercent={Number(existingAttempt.predictionValue) || 85}
                  allowExploreControls={phase === "explore"}
                  onParameterInteract={handleMarkExplored}
                />
              )}
              {lab.id === "calculus" && (
                <CalculusDualSim
                  choiceId={existingAttempt.predictionValue}
                  pinnedTime={existingAttempt.pinnedTime}
                  allowExploreControls={phase === "explore"}
                  onParameterInteract={handleMarkExplored}
                />
              )}
              {lab.id === "complexity" && (
                <ComplexityDualSim
                  choiceId={existingAttempt.predictionValue}
                  allowExploreControls={phase === "explore"}
                  onParameterInteract={handleMarkExplored}
                />
              )}
            </div>

            <div className="rounded-xl border border-[#D6DFE9] bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-3xl">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0B5FFF]">
                    <Lightbulb className="h-4 w-4" aria-hidden="true" />
                    <span>{lab.realityPrincipleTitle}</span>
                  </div>
                  <div className="font-mono-num mt-2 inline-block rounded bg-[#EDF1F7] px-3 py-1.5 text-xs font-semibold text-[#101A28]">
                    {lab.realityPrincipleFormula}
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#43536B]">
                    {lab.realityExplanation}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {phase === "conflict" ? (
                    <button
                      type="button"
                      onClick={() => setPhase("explore")}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#0B5FFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#004AD9] transition-colors"
                    >
                      Unlock Parameter Sandbox
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPhase("verify")}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#097C52] px-4 py-2 text-sm font-semibold text-white hover:bg-[#076341] transition-colors"
                    >
                      Proceed to Feynman Teach-Back
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

      {/* PHASE 4: FEYNMAN TEACH-BACK & TRANSFER POST-CHECK */}
      {phase === "verify" && existingAttempt && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Part A: Feynman Plain-Language Teach-Back */}
          <div className="rounded-xl border border-[#D6DFE9] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-[#101A28]">
                Part A: Feynman Teach-Back
              </h3>
              <button
                type="button"
                onClick={() => {
                  setFeynmanText(lab.feynmanSampleStrong);
                  handleCheckFeynman(lab.feynmanSampleStrong);
                }}
                className="text-xs font-medium text-[#0B5FFF] hover:underline"
              >
                Insert sample strong explanation
              </button>
            </div>
            <p className="mt-1.5 text-sm text-[#43536B]">{lab.feynmanPrompt}</p>

            <label htmlFor="feynman-input" className="sr-only">
              Your plain-language causal explanation
            </label>
            <textarea
              id="feynman-input"
              rows={4}
              value={feynmanText}
              onChange={(e) => setFeynmanText(e.target.value)}
              placeholder="Explain the underlying cause-and-effect mechanism in plain English..."
              className="mt-3 w-full rounded-lg border border-[#D6DFE9] bg-[#F8FAFC] p-3 text-sm text-[#101A28] placeholder:text-[#7B8CA3] focus:bg-white"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleCheckFeynman()}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#101A28] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E2E45]"
              >
                Evaluate causal mechanisms
              </button>
              {feynmanEval && (
                <span
                  className={`font-mono-num text-xs font-semibold ${
                    feynmanEval.passed ? "text-[#097C52]" : "text-[#C77700]"
                  }`}
                >
                  Causal Rubric: {feynmanEval.scorePercent}%
                </span>
              )}
            </div>

            <div className="mt-4 space-y-2 border-t border-[#E6ECF3] pt-3.5">
              <div className="text-xs font-medium text-[#43536B]">
                Causal concept checklist (transparent rubric):
              </div>
              {lab.causalLinks.map((link) => {
                const matched = feynmanEval?.matchedIds.includes(link.id) ?? false;
                return (
                  <div
                    key={link.id}
                    className={`flex items-start gap-2 rounded-md border px-3 py-2 text-xs ${
                      matched
                        ? "border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]"
                        : "border-[#E6ECF3] bg-[#F8FAFC] text-[#43536B]"
                    }`}
                  >
                    {matched ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#097C52]" aria-hidden="true" />
                    ) : (
                      <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]" aria-hidden="true" />
                    )}
                    <div>
                      <div className="font-semibold">{link.label}</div>
                      {!matched && feynmanEval && (
                        <div className="mt-0.5 text-[#5D6E85]">{link.promptHint}</div>
                      )}
                    </div>
                  </div>
                );
              })}
              {feynmanEval && (
                <p
                  role="status"
                  aria-live="polite"
                  className="pt-1 text-xs font-medium text-[#101A28]"
                >
                  {feynmanEval.feedback}
                </p>
              )}
            </div>
          </div>

          {/* Part B: Novel Transfer Post-Check + Post-Confidence */}
          <div className="flex flex-col justify-between rounded-xl border border-[#D6DFE9] bg-white p-5">
            <div>
              <h3 className="font-display text-base font-semibold text-[#101A28]">
                Part B: Conceptual Transfer Post-Check
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#101A28]">
                {lab.transferQuestion.scenario}
              </p>

              {/* Post-Confidence Calibration Slider */}
              <div className="mt-3.5 rounded-lg border border-[#E6ECF3] bg-[#F8FAFC] px-3.5 py-2.5">
                <label
                  htmlFor="post-conf-slider"
                  className="flex justify-between text-xs font-medium text-[#43536B]"
                >
                  <span>Post-lab confidence (plotted as shift arrow in Report)</span>
                  <span className="font-mono-num font-semibold text-[#097C52]">
                    {postConfidence}%
                  </span>
                </label>
                <input
                  id="post-conf-slider"
                  type="range"
                  min={20}
                  max={100}
                  step={5}
                  value={postConfidence}
                  onChange={(e) => {
                    const nextC = Number(e.target.value);
                    setPostConfidence(nextC);
                    if (existingAttempt && existingAttempt.postCorrect !== null) {
                      onSaveAttempt({ ...existingAttempt, postConfidence: nextC });
                    }
                  }}
                  className="mt-1.5 w-full"
                />
              </div>

              <div className="mt-3.5 space-y-2.5">
                {lab.transferQuestion.options.map((opt) => {
                  const isChosen = transferAnswerId === opt.id;
                  let style =
                    "border-[#D6DFE9] bg-white hover:border-[#94A3B8] text-[#101A28]";
                  if (isChosen && opt.isCorrect) {
                    style = "border-[#097C52] bg-[#ECFDF3] text-[#067647]";
                  } else if (isChosen && !opt.isCorrect) {
                    style = "border-[#D92D20] bg-[#FEF3F2] text-[#B42318]";
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectTransfer(opt.id)}
                      className={`w-full rounded-lg border p-3.5 text-left text-sm transition-colors ${style}`}
                    >
                      <div className="font-medium">{opt.label}</div>
                      {isChosen && (
                        <p className="mt-1.5 text-xs leading-relaxed opacity-90">
                          {opt.explanation}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {existingAttempt.postCorrect !== null && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6ECF3] pt-4">
                <div className="text-xs font-medium text-[#43536B]">
                  {!existingAttempt.preCorrect && existingAttempt.postCorrect
                    ? "Conceptual shift verified: Pre → Post migration logged!"
                    : existingAttempt.postCorrect
                    ? "Transfer check passed and logged to your Gain Report."
                    : "Review the simulation sandbox and try the transfer check again."}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onOpenReport}
                    className="rounded-lg border border-[#D6DFE9] bg-white px-3.5 py-2 text-xs font-semibold text-[#101A28] hover:bg-[#F5F7FA]"
                  >
                    View Diagnostic Report
                  </button>
                  {!isLastLab && (
                    <button
                      type="button"
                      onClick={onGoNextLab}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B5FFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#004AD9]"
                    >
                      Next Lab
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
