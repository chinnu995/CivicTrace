"use client";

import React, { useState } from "react";
import { RepairEvidence } from "@/types/civic";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, Eye, Info, SlidersHorizontal } from "lucide-react";

export function BeforeAfterComparison({
  evidence,
}: {
  evidence: RepairEvidence;
}) {
  const [viewMode, setViewMode] = useState<"side-by-side" | "slider">("side-by-side");
  const [sliderPos, setSliderPos] = useState(50);

  const ai = evidence.aiComparison;

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <CardTitle>
            Before & After Repair Verification (Attempt #{evidence.attemptNumber})
          </CardTitle>
          <p className="mt-1 text-xs text-[#64748B]">
            Submitted by {evidence.workerName} on{" "}
            {formatDateTime(evidence.submittedAt)}
          </p>
        </div>
        <div className="inline-flex rounded-md border border-[#E2E8F0] bg-[#F5F7FA] p-0.5">
          <button
            type="button"
            onClick={() => setViewMode("side-by-side")}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
              viewMode === "side-by-side"
                ? "bg-white text-[#102A43] shadow-xs"
                : "text-[#64748B]"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Side-by-Side
          </button>
          <button
            type="button"
            onClick={() => setViewMode("slider")}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
              viewMode === "slider"
                ? "bg-white text-[#102A43] shadow-xs"
                : "text-[#64748B]"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Slider
          </button>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {viewMode === "side-by-side" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <span className="inline-block rounded bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700 border border-red-200">
                Before Repair
              </span>
              <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F1F5F9]">
                <img
                  src={evidence.beforeImageUrl}
                  alt="Before repair civic issue"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="inline-block rounded bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700 border border-green-200">
                After Repair
              </span>
              <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F1F5F9]">
                <img
                  src={evidence.afterImageUrl}
                  alt="After repair evidence"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-[#E2E8F0] select-none">
              <img
                src={evidence.afterImageUrl}
                alt="After repair"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${sliderPos}%` }}
              >
                <img
                  src={evidence.beforeImageUrl}
                  alt="Before repair"
                  className="h-full w-full object-cover max-w-none"
                  style={{ width: "100%" }}
                />
              </div>
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-white shadow-md"
                style={{ left: `${sliderPos}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              aria-label="Before and after comparison slider"
              className="w-full accent-[#173B57]"
            />
          </div>
        )}

        <div className="rounded-md bg-[#F5F7FA] p-3 text-xs">
          <span className="font-semibold text-[#102A43]">Field Worker Notes: </span>
          <span className="text-[#182230]">{evidence.workNotes}</span>
        </div>

        {ai && (
          <div className="rounded-lg border border-[#E2E8F0] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#0D9488]" />
                <span className="text-sm font-semibold text-[#102A43]">
                  AI Visual Comparison: {ai.assessment}
                </span>
              </div>
              <span className="text-xs font-medium text-[#64748B]">
                Scene Consistency: {ai.sceneConsistency} · Confidence: {ai.confidence}%
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <p className="font-semibold text-[#102A43] mb-1">
                  Before Observations
                </p>
                <ul className="list-disc pl-4 text-[#64748B] space-y-0.5">
                  {ai.beforeObservations.map((o, i) => (
                    <li key={i}>{o}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-[#102A43] mb-1">
                  After Observations
                </p>
                <ul className="list-disc pl-4 text-[#64748B] space-y-0.5">
                  {ai.afterObservations.map((o, i) => (
                    <li key={i}>{o}</li>
                  ))}
                </ul>
              </div>
            </div>

            {ai.warnings.length > 0 && (
              <div className="rounded bg-red-50 border border-red-200 p-2.5 text-xs text-red-700 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>{ai.warnings.join(" ")}</div>
              </div>
            )}

            <div className="rounded bg-amber-50/70 border border-amber-200 p-2.5 text-xs text-amber-900 flex items-start gap-2">
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
              <div>
                <span className="font-semibold">Human Review Required: </span>
                AI comparison assists verification but cannot guarantee structural
                safety or repair authenticity from photographs alone.
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
