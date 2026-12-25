"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, AlertTriangle, CheckCircle2 } from "lucide-react";
import { playFaultAlertTone } from "@/lib/sound";
import type { Point2D } from "@/lib/types";

interface MechanicsDualSimProps {
  choiceId: string;
  drawnPath?: Point2D[];
  soundEnabled?: boolean;
  allowExploreControls: boolean;
  onParameterInteract?: () => void;
}

interface Vec2 {
  x: number;
  y: number;
}

interface SimState {
  t: number;
  pos: Vec2;
  vel: Vec2;
  trail: Vec2[];
  violationText: string | null;
}

const BURN_START = 1.2;
const BURN_END = 3.2;
const TOTAL_TIME = 7.4;

function createInitialState(vx0: number): SimState {
  return {
    t: 0,
    pos: { x: 38, y: 205 },
    vel: { x: vx0, y: 0 },
    trail: [{ x: 38, y: 205 }],
    violationText: null,
  };
}

function stepReality(
  state: SimState,
  dt: number,
  thrust: number,
  earthDrag: number
): SimState {
  const nextT = state.t + dt;
  const burning = nextT >= BURN_START && nextT <= BURN_END;
  const ayThrust = burning ? -thrust : 0;
  const dragCoeff = earthDrag * 0.65;

  const ax = -dragCoeff * state.vel.x;
  const ay = ayThrust - dragCoeff * state.vel.y;

  const vx = state.vel.x + ax * dt;
  const vy = state.vel.y + ay * dt;
  const x = state.pos.x + vx * dt;
  const y = state.pos.y + vy * dt;

  const trail =
    state.trail.length < 300 ? [...state.trail, { x, y }] : state.trail;

  return {
    t: nextT,
    pos: { x, y },
    vel: { x: vx, y: vy },
    trail,
    violationText: null,
  };
}

function stepMentalModel(
  state: SimState,
  dt: number,
  choiceId: string,
  thrust: number
): SimState {
  const nextT = state.t + dt;
  const burning = nextT >= BURN_START && nextT <= BURN_END;
  const postBurn = nextT > BURN_END;

  let vx = state.vel.x;
  let vy = state.vel.y;
  let violationText: string | null = null;

  if (choiceId === "newtonian-diagonal") {
    if (burning) {
      vy -= thrust * dt;
    }
  } else if (choiceId === "impetus-decay") {
    if (burning) {
      vy -= thrust * dt;
    } else if (postBurn) {
      vy *= Math.exp(-1.15 * dt);
      violationText = "Phantom downward force: vy decaying while F_net = 0";
    }
  } else if (choiceId === "force-hijack") {
    if (burning) {
      vx *= Math.exp(-3.6 * dt);
      vy -= thrust * dt;
      violationText = "Horizontal momentum erased without any leftward force";
    } else if (postBurn) {
      vx = 0;
      violationText = "Vector violation: vx vanished despite F_x = 0";
    }
  } else if (choiceId === "force-equals-velocity") {
    if (burning) {
      vy -= thrust * dt;
    } else if (postBurn) {
      vx *= Math.exp(-2.8 * dt);
      vy *= Math.exp(-2.8 * dt);
      violationText = "Aristotelian stall: probe decelerating with zero braking force";
    }
  }

  const x = state.pos.x + vx * dt;
  const y = state.pos.y + vy * dt;
  const trail =
    state.trail.length < 300 ? [...state.trail, { x, y }] : state.trail;

  return {
    t: nextT,
    pos: { x, y },
    vel: { x: vx, y: vy },
    trail,
    violationText,
  };
}

function drawViewport(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: SimState,
  themeColor: string,
  isFault: boolean,
  earthDrag: number,
  drawnGhostPath?: Point2D[]
) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#0D1520";
  ctx.fillRect(0, 0, width, height);

  // Oscilloscope grid
  ctx.strokeStyle = "rgba(148, 184, 232, 0.09)";
  ctx.lineWidth = 1;
  for (let gx = 0; gx < width; gx += 28) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
    ctx.stroke();
  }
  for (let gy = 0; gy < height; gy += 28) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }

  // Burn zone highlight
  const burnX1 = 38 + 46 * BURN_START;
  const burnX2 = 38 + 46 * BURN_END;
  ctx.fillStyle = "rgba(245, 158, 11, 0.08)";
  ctx.fillRect(burnX1, 0, burnX2 - burnX1, height);
  ctx.strokeStyle = "rgba(245, 158, 11, 0.35)";
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(burnX1, 0);
  ctx.lineTo(burnX1, height);
  ctx.moveTo(burnX2, 0);
  ctx.lineTo(burnX2, height);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "rgba(251, 191, 36, 0.9)";
  ctx.font = '600 10px "IBM Plex Mono", monospace';
  ctx.fillText("THRUST (2s)", burnX1 + 8, 16);
  ctx.fillStyle = "rgba(148, 184, 232, 0.78)";
  ctx.fillText(
    earthDrag > 0.02
      ? `AIR DRAG ACTIVE (${Math.round(earthDrag * 100)}%)`
      : "POST-CUTOFF: F_net = 0",
    burnX2 + 12,
    16
  );

  // Optional learner hand-drawn ghost path overlay inside World A
  if (drawnGhostPath && drawnGhostPath.length > 1) {
    ctx.strokeStyle = "rgba(249, 115, 22, 0.55)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(drawnGhostPath[0].x, drawnGhostPath[0].y);
    for (let i = 1; i < drawnGhostPath.length; i++) {
      ctx.lineTo(drawnGhostPath[i].x, drawnGhostPath[i].y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    const tip = drawnGhostPath[drawnGhostPath.length - 1];
    ctx.fillStyle = "#FDBA74";
    ctx.font = '500 9.5px "IBM Plex Mono", monospace';
    ctx.fillText("YOUR SKETCH", Math.min(width - 78, tip.x - 16), Math.max(30, tip.y - 8));
  }

  // Simulated trail
  if (state.trail.length > 1) {
    ctx.strokeStyle = themeColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(state.trail[0].x, state.trail[0].y);
    for (let i = 1; i < state.trail.length; i++) {
      ctx.lineTo(state.trail[i].x, state.trail[i].y);
    }
    ctx.stroke();
  }

  // Velocity vectors
  const { x, y } = state.pos;
  const scale = 0.65;
  const vxEnd = x + state.vel.x * scale;
  const vyEnd = y + state.vel.y * scale;

  ctx.strokeStyle = "rgba(148, 184, 232, 0.5)";
  ctx.lineWidth = 1.25;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(vxEnd, y);
  ctx.moveTo(x, y);
  ctx.lineTo(x, vyEnd);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = "#F8FAFC";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(vxEnd, vyEnd);
  ctx.stroke();

  // Thruster plume
  const burning = state.t >= BURN_START && state.t <= BURN_END;
  if (burning) {
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 7);
    ctx.lineTo(x + 4, y + 7);
    ctx.lineTo(x, y + 21 + Math.sin(state.t * 45) * 3);
    ctx.closePath();
    ctx.fill();
  }

  // Probe dot
  ctx.fillStyle = themeColor;
  ctx.beginPath();
  ctx.arc(x, y, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 1.75;
  ctx.stroke();

  // Telemetry bottom bar
  const speed = Math.hypot(state.vel.x, state.vel.y);
  const fNet = burning ? "UPWARD THRUST" : earthDrag > 0.02 ? "DRAG FORCE" : "0.0 N";
  ctx.fillStyle = "rgba(13, 21, 32, 0.88)";
  ctx.fillRect(0, height - 28, width, 28);
  ctx.fillStyle = "#CBD5E1";
  ctx.font = '500 11px "IBM Plex Mono", monospace';
  ctx.fillText(
    `t=${state.t.toFixed(1)}s   vx=${(state.vel.x / 4.6).toFixed(1)}   vy=${(-state.vel.y / 4.6).toFixed(1)}   |v|=${(speed / 4.6).toFixed(1)}   F=${fNet}`,
    10,
    height - 10
  );

  if (isFault && state.violationText) {
    ctx.strokeStyle = "rgba(217, 45, 32, 0.72)";
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, width - 3, height - 3);
  }
}

export function MechanicsDualSim({
  choiceId,
  drawnPath,
  soundEnabled = false,
  allowExploreControls,
  onParameterInteract,
}: MechanicsDualSimProps) {
  const leftCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rightCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const playedAlertRef = useRef(false);

  const [vx0, setVx0] = useState(46);
  const [thrust, setThrust] = useState(20);
  const [earthDrag, setEarthDrag] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [telemetry, setTelemetry] = useState<{
    t: number;
    violation: string | null;
    leftVy: number;
    rightVy: number;
    leftMomentumPct: number;
    rightMomentumPct: number;
  }>({
    t: 0,
    violation: null,
    leftVy: 0,
    rightVy: 0,
    leftMomentumPct: 100,
    rightMomentumPct: 100,
  });

  const leftRef = useRef<SimState>(createInitialState(46));
  const rightRef = useRef<SimState>(createInitialState(46));
  const [runSeed, setRunSeed] = useState(0);

  const isCorrectChoice = choiceId === "newtonian-diagonal";

  const resetSim = () => {
    leftRef.current = createInitialState(vx0);
    rightRef.current = createInitialState(vx0);
    playedAlertRef.current = false;
    setIsPlaying(true);
    setRunSeed((s) => s + 1);
  };

  useEffect(() => {
    leftRef.current = createInitialState(vx0);
    rightRef.current = createInitialState(vx0);
    playedAlertRef.current = false;
    setIsPlaying(true);
  }, [choiceId, vx0, thrust, earthDrag]);

  useEffect(() => {
    let frameId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.04);
      lastTs = now;

      if (isPlaying && rightRef.current.t < TOTAL_TIME) {
        leftRef.current = stepMentalModel(leftRef.current, dt, choiceId, thrust);
        rightRef.current = stepReality(rightRef.current, dt, thrust, earthDrag);

        if (leftRef.current.violationText && !playedAlertRef.current) {
          playedAlertRef.current = true;
          playFaultAlertTone(soundEnabled);
        }
      }

      const lCanvas = leftCanvasRef.current;
      const rCanvas = rightCanvasRef.current;
      if (lCanvas) {
        const ctx = lCanvas.getContext("2d");
        if (ctx) {
          drawViewport(
            ctx,
            lCanvas.width,
            lCanvas.height,
            leftRef.current,
            isCorrectChoice ? "#10B981" : "#F04438",
            !isCorrectChoice,
            0,
            drawnPath
          );
        }
      }
      if (rCanvas) {
        const ctx = rCanvas.getContext("2d");
        if (ctx) {
          drawViewport(
            ctx,
            rCanvas.width,
            rCanvas.height,
            rightRef.current,
            "#38BDF8",
            false,
            earthDrag
          );
        }
      }

      // Compute momentum conservation percentage after cutoff (baseline = |v| at t=3.2s)
      const peakSpeed = Math.hypot(vx0, thrust * 2.0);
      const curLeftSpeed = Math.hypot(leftRef.current.vel.x, leftRef.current.vel.y);
      const curRightSpeed = Math.hypot(rightRef.current.vel.x, rightRef.current.vel.y);
      const post = rightRef.current.t > BURN_END;

      setTelemetry({
        t: rightRef.current.t,
        violation: leftRef.current.violationText,
        leftVy: -leftRef.current.vel.y / 4.6,
        rightVy: -rightRef.current.vel.y / 4.6,
        leftMomentumPct: post ? Math.min(100, Math.round((curLeftSpeed / peakSpeed) * 100)) : 100,
        rightMomentumPct: post ? Math.min(100, Math.round((curRightSpeed / peakSpeed) * 100)) : 100,
      });

      if (isPlaying && rightRef.current.t < TOTAL_TIME) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, choiceId, thrust, earthDrag, isCorrectChoice, runSeed, drawnPath, soundEnabled, vx0]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (rightRef.current.t >= TOTAL_TIME) {
                resetSim();
              } else {
                setIsPlaying((p) => !p);
              }
            }}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-[#101A28] px-3.5 py-1.5 text-sm font-medium text-white hover:bg-[#1E2E45] transition-colors"
          >
            {isPlaying && telemetry.t < TOTAL_TIME ? (
              <>
                <Pause className="h-4 w-4" aria-hidden="true" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                {telemetry.t >= TOTAL_TIME ? "Replay" : "Play"}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={resetSim}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[#D6DFE9] bg-white px-3 py-1.5 text-sm font-medium text-[#101A28] hover:bg-[#EDF1F7] transition-colors"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset run
          </button>
        </div>

        {/* Live Conservation of Momentum Meter */}
        <div className="flex flex-wrap items-center gap-4 font-mono-num text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[#43536B]">World A Momentum |p|:</span>
            <div className="h-2 w-20 overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className={`h-full transition-all duration-150 ${
                  telemetry.leftMomentumPct < 92 ? "bg-[#D92D20]" : "bg-[#097C52]"
                }`}
                style={{ width: `${telemetry.leftMomentumPct}%` }}
              />
            </div>
            <span className="font-semibold text-[#101A28]">{telemetry.leftMomentumPct}%</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#43536B]">Reality |p|:</span>
            <div className="h-2 w-20 overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className="h-full bg-[#0B5FFF] transition-all duration-150"
                style={{ width: `${telemetry.rightMomentumPct}%` }}
              />
            </div>
            <span className="font-semibold text-[#0B5FFF]">{telemetry.rightMomentumPct}%</span>
          </div>
        </div>
      </div>

      {/* Twin Oscilloscope Simulation Viewports */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="overflow-hidden rounded-lg border border-[#23344A] bg-[#0D1520]">
          <div className="flex items-center justify-between border-b border-[#23344A] bg-[#131F2E] px-3.5 py-2.5">
            <div>
              <h4 className="font-display text-sm font-semibold text-white">
                World A: Your Mental Model {drawnPath && drawnPath.length > 1 ? "(From Your Sketch)" : ""}
              </h4>
              <p className="text-xs text-[#94A3B8]">
                Simulated using your drawn rule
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
          <canvas
            ref={leftCanvasRef}
            width={460}
            height={260}
            className="block h-auto w-full"
            aria-label="Simulation canvas showing your predicted probe trajectory"
          />
          <div
            role="status"
            aria-live="polite"
            className={`flex min-h-11 items-center gap-2 border-t border-[#23344A] px-3.5 py-2 text-xs ${
              telemetry.violation
                ? "bg-[#3A1619] text-[#FECDD3]"
                : isCorrectChoice
                ? "bg-[#0F2C22] text-[#A7F3D0]"
                : "bg-[#131F2E] text-[#94A3B8]"
            }`}
          >
            {telemetry.violation ? (
              <>
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#F97066]" aria-hidden="true" />
                <span>{telemetry.violation}</span>
              </>
            ) : isCorrectChoice ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                <span>No conservation law violated — both velocity components persist after cutoff.</span>
              </>
            ) : (
              <span>Watch what happens immediately after the thruster shuts off at t = 3.2s...</span>
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-[#23344A] bg-[#0D1520]">
          <div className="flex items-center justify-between border-b border-[#23344A] bg-[#131F2E] px-3.5 py-2.5">
            <div>
              <h4 className="font-display text-sm font-semibold text-white">
                World B: Newtonian Reality
              </h4>
              <p className="text-xs text-[#94A3B8]">
                True 2D kinematics (F = ma)
              </p>
            </div>
            <span className="rounded-full bg-[#0B5FFF]/25 px-2.5 py-0.5 text-xs font-medium text-[#7DD3FC]">
              Verified physics
            </span>
          </div>
          <canvas
            ref={rightCanvasRef}
            width={460}
            height={260}
            className="block h-auto w-full"
            aria-label="Simulation canvas showing true Newtonian probe trajectory"
          />
          <div className="flex min-h-11 items-center justify-between gap-2 border-t border-[#23344A] bg-[#131F2E] px-3.5 py-2 text-xs text-[#CBD5E1]">
            <span>
              {earthDrag > 0.02
                ? "Notice: Earth air drag creates a real backward force that mimics 'impetus decay'!"
                : "Post-cutoff: vx and vy lock constant, locking a straight diagonal path."}
            </span>
            <span className="font-mono-num shrink-0 text-[#38BDF8]">
              Δvy = {(telemetry.rightVy - telemetry.leftVy).toFixed(1)} m/s
            </span>
          </div>
        </div>
      </div>

      {/* Manipulable Sandbox Controls */}
      {allowExploreControls && (
        <div className="rounded-lg border border-[#D6DFE9] bg-[#F8FAFC] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-sm font-semibold text-[#101A28]">
              Sandbox controls: test why Earth intuition tricks us
            </h4>
            <button
              type="button"
              onClick={() => {
                setEarthDrag(earthDrag > 0 ? 0 : 0.75);
                onParameterInteract?.();
              }}
              className={`rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
                earthDrag > 0
                  ? "border-[#C77700] bg-[#FEF3C7] text-[#92400E]"
                  : "border-[#D6DFE9] bg-white text-[#101A28] hover:bg-[#EDF1F7]"
              }`}
            >
              {earthDrag > 0 ? "Return to Deep-Space Vacuum" : "Turn On Earth Air Drag"}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="mech-vx"
                className="flex justify-between text-xs font-medium text-[#43536B]"
              >
                <span>Initial rightward speed</span>
                <span className="font-mono-num text-[#101A28]">
                  {(vx0 / 4.6).toFixed(1)} m/s
                </span>
              </label>
              <input
                id="mech-vx"
                type="range"
                min={25}
                max={65}
                value={vx0}
                onChange={(e) => {
                  setVx0(Number(e.target.value));
                  onParameterInteract?.();
                }}
                className="mt-1.5 w-full"
              />
            </div>

            <div>
              <label
                htmlFor="mech-thrust"
                className="flex justify-between text-xs font-medium text-[#43536B]"
              >
                <span>Upward thruster impulse</span>
                <span className="font-mono-num text-[#101A28]">
                  {(thrust / 2).toFixed(1)} m/s²
                </span>
              </label>
              <input
                id="mech-thrust"
                type="range"
                min={10}
                max={34}
                value={thrust}
                onChange={(e) => {
                  setThrust(Number(e.target.value));
                  onParameterInteract?.();
                }}
                className="mt-1.5 w-full"
              />
            </div>

            <div>
              <label
                htmlFor="mech-drag"
                className="flex justify-between text-xs font-medium text-[#43536B]"
              >
                <span>Air drag (Earth vs. Space)</span>
                <span className="font-mono-num text-[#101A28]">
                  {Math.round(earthDrag * 100)}%
                </span>
              </label>
              <input
                id="mech-drag"
                type="range"
                min={0}
                max={100}
                value={Math.round(earthDrag * 100)}
                onChange={(e) => {
                  setEarthDrag(Number(e.target.value) / 100);
                  onParameterInteract?.();
                }}
                className="range-calibration mt-1.5 w-full"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
