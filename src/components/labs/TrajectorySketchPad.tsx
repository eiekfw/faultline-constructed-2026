"use client";

import React, { useEffect, useRef, useState } from "react";
import { Eraser, PenTool } from "lucide-react";
import {
  CUTOFF_ORIGIN,
  classifyDrawnTrajectory,
  generatePresetSketch,
  type SketchClassification,
} from "@/lib/sketchClassifier";
import type { Point2D } from "@/lib/types";

interface TrajectorySketchPadProps {
  drawnPoints: Point2D[];
  selectedChoiceId: string;
  onSketchChange: (points: Point2D[], choiceId: string) => void;
}

const PRESETS: {
  id:
    | "impetus-decay"
    | "force-hijack"
    | "force-equals-velocity"
    | "newtonian-diagonal";
  label: string;
  hint: string;
}[] = [
  {
    id: "impetus-decay",
    label: "Curve back horizontal",
    hint: "Upward push fades away",
  },
  {
    id: "force-hijack",
    label: "Turn 90° straight up",
    hint: "Thruster overrides drift",
  },
  {
    id: "force-equals-velocity",
    label: "Coast to a stop",
    hint: "Stops once engine cuts off",
  },
  {
    id: "newtonian-diagonal",
    label: "Straight diagonal line",
    hint: "Constant vx and vy forever",
  },
];

export function TrajectorySketchPad({
  drawnPoints,
  selectedChoiceId,
  onSketchChange,
}: TrajectorySketchPadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointsRef = useRef<Point2D[]>(drawnPoints);
  const drawingRef = useRef(false);

  const [livePoints, setLivePoints] = useState<Point2D[]>(drawnPoints);
  const [classification, setClassification] =
    useState<SketchClassification | null>(
      drawnPoints.length >= 3 ? classifyDrawnTrajectory(drawnPoints) : null
    );

  useEffect(() => {
    pointsRef.current = drawnPoints;
    setLivePoints(drawnPoints);
    setClassification(
      drawnPoints.length >= 3 ? classifyDrawnTrajectory(drawnPoints) : null
    );
  }, [drawnPoints]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#0D1520";
    ctx.fillRect(0, 0, W, H);

    // Oscilloscope grid
    ctx.strokeStyle = "rgba(148, 184, 232, 0.09)";
    ctx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 28) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, H);
      ctx.stroke();
    }
    for (let gy = 0; gy < H; gy += 28) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(W, gy);
      ctx.stroke();
    }

    // Burn zone (x=93 to x=185)
    ctx.fillStyle = "rgba(245, 158, 11, 0.10)";
    ctx.fillRect(93, 0, 92, H);
    ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(93, 0);
    ctx.lineTo(93, H);
    ctx.moveTo(185, 0);
    ctx.lineTo(185, H);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#FBBF24";
    ctx.font = '600 10px "IBM Plex Mono", monospace';
    ctx.fillText("THRUST (2s)", 102, 18);
    ctx.fillStyle = "#94A3B8";
    ctx.fillText("DRAW HERE · VACUUM (F_net = 0)", 198, 18);

    // Fixed pre-burn + burn trajectory leading to CUTOFF_ORIGIN (185, 165)
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(38, 205);
    ctx.lineTo(93, 205);
    ctx.quadraticCurveTo(145, 205, CUTOFF_ORIGIN.x, CUTOFF_ORIGIN.y);
    ctx.stroke();

    ctx.fillStyle = "#7DD3FC";
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillText("vx = 10 m/s →", 24, 224);

    // Glowing yellow CUTOFF target
    ctx.fillStyle = "rgba(245, 158, 11, 0.25)";
    ctx.beginPath();
    ctx.arc(CUTOFF_ORIGIN.x, CUTOFF_ORIGIN.y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.arc(CUTOFF_ORIGIN.x, CUTOFF_ORIGIN.y, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#FDE68A";
    ctx.font = '600 10px "IBM Plex Mono", monospace';
    ctx.fillText("CUTOFF", CUTOFF_ORIGIN.x - 18, CUTOFF_ORIGIN.y + 24);

    if (livePoints.length < 2) {
      ctx.fillStyle = "rgba(203, 213, 225, 0.72)";
      ctx.font = '500 11.5px "Inter", sans-serif';
      ctx.fillText("Drag right from the yellow CUTOFF dot", 206, 128);
      ctx.fillStyle = "rgba(148, 163, 184, 0.65)";
      ctx.font = '400 10.5px "Inter", sans-serif';
      ctx.fillText("to sketch your predicted trajectory", 206, 146);
    }

    if (livePoints.length > 1) {
      ctx.strokeStyle = "#F97316";
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(livePoints[0].x, livePoints[0].y);
      for (let i = 1; i < livePoints.length; i++) {
        ctx.lineTo(livePoints[i].x, livePoints[i].y);
      }
      ctx.stroke();

      const tip = livePoints[livePoints.length - 1];
      ctx.fillStyle = "#F97316";
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }, [livePoints]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point2D => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: Math.max(
        CUTOFF_ORIGIN.x,
        Math.min(canvas.width - 10, (e.clientX - rect.left) * scaleX)
      ),
      y: Math.max(12, Math.min(canvas.height - 12, (e.clientY - rect.top) * scaleY)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic pointer events
    }
    const pt = getCanvasPoint(e);
    drawingRef.current = true;
    const initial = [CUTOFF_ORIGIN, pt];
    pointsRef.current = initial;
    setLivePoints(initial);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const pt = getCanvasPoint(e);
    const prev = pointsRef.current;
    const last = prev[prev.length - 1];
    if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 4) return;
    const next = [...prev, pt];
    pointsRef.current = next;
    setLivePoints(next);
  };

  const finishStroke = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const finalPts = pointsRef.current;
    const cls = classifyDrawnTrajectory(finalPts);
    setClassification(cls);
    onSketchChange(finalPts, cls.choiceId);
  };

  const applyPreset = (
    id:
      | "impetus-decay"
      | "force-hijack"
      | "force-equals-velocity"
      | "newtonian-diagonal"
  ) => {
    const pts = generatePresetSketch(id);
    pointsRef.current = pts;
    setLivePoints(pts);
    const cls = classifyDrawnTrajectory(pts);
    const mapped: SketchClassification = { ...cls, choiceId: id };
    setClassification(mapped);
    onSketchChange(pts, id);
  };

  const clearSketch = () => {
    pointsRef.current = [];
    setLivePoints([]);
    setClassification(null);
    onSketchChange([], "");
  };

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.45fr_1fr]">
      {/* Left: Crisp Oscilloscope Sketch Canvas */}
      <div className="overflow-hidden rounded-xl border border-[#23344A] bg-[#0D1520]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#23344A] bg-[#131F2E] px-3.5 py-2 text-xs text-white">
          <div className="flex items-center gap-2 font-medium">
            <PenTool className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
            <span>Sketch Post-Cutoff Trajectory</span>
          </div>
          <button
            type="button"
            onClick={clearSketch}
            className="inline-flex items-center gap-1 rounded border border-[#334B69] px-2 py-0.5 text-[11px] text-[#CBD5E1] hover:bg-[#1E2E45]"
          >
            <Eraser className="h-3 w-3" aria-hidden="true" />
            Clear
          </button>
        </div>

        <canvas
          ref={canvasRef}
          width={460}
          height={260}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          style={{ touchAction: "none" }}
          className="block h-auto w-full cursor-crosshair select-none"
          aria-label="Interactive deep space trajectory drawing canvas. Drag from the yellow cutoff point to draw your predicted probe path, or use the trajectory preset buttons."
        />
      </div>

      {/* Right: Live Geometric Classifier Readout + Accessible Presets */}
      <div className="space-y-3">
        <div className="rounded-lg border border-[#D6DFE9] bg-[#F8FAFC] p-3.5 text-xs">
          <div className="font-semibold text-[#101A28]">
            Live Geometric Classifier
          </div>
          {classification ? (
            <div className="mt-1.5 space-y-1">
              <div className="font-mono-num font-semibold text-[#0B5FFF]">
                {classification.confidenceHint}
              </div>
              <p className="leading-relaxed text-[#43536B]">
                {classification.geometricReason}
              </p>
            </div>
          ) : (
            <p className="mt-1 leading-relaxed text-[#5D6E85]">
              Draw directly on the oscilloscope canvas on the left—or click one of the quick trajectory presets below.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="text-xs font-medium text-[#5D6E85]">
            Accessible quick-sketch presets:
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {PRESETS.map((preset) => {
              const active = selectedChoiceId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    active
                      ? "border-[#0B5FFF] bg-[#EFF6FF] text-[#0B5FFF]"
                      : "border-[#D6DFE9] bg-white text-[#101A28] hover:bg-[#F5F7FA]"
                  }`}
                >
                  <span className="font-semibold">{preset.label}</span>
                  <span className="text-[11px] opacity-75">{preset.hint}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
