import React from "react";
import { PriorityBreakdown as PriorityBreakdownType } from "@/types/civic";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PriorityBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";
import { Info, ShieldAlert } from "lucide-react";

interface PriorityBreakdownProps {
  breakdown: PriorityBreakdownType;
  canOverride?: boolean;
  onRequestOverride?: () => void;
}

export function PriorityBreakdown({
  breakdown,
  canOverride = false,
  onRequestOverride,
}: PriorityBreakdownProps) {
  const factors = [
    {
      label: "Damage Severity",
      weight: "40%",
      score: breakdown.components.damageSeverity,
      color: "bg-[#173B57]",
    },
    {
      label: "Public Safety Risk",
      weight: "30%",
      score: breakdown.components.publicSafetyRisk,
      color: "bg-[#DC2626]",
    },
    {
      label: "Repeat Reports",
      weight: "20%",
      score: breakdown.components.repeatReports,
      color: "bg-[#0D9488]",
    },
    {
      label: "Waiting Time",
      weight: "10%",
      score: breakdown.components.waitingTime,
      color: "bg-[#D97706]",
    },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle>Explainable Priority Score</CardTitle>
          <p className="mt-1 text-xs text-[#64748B]">
            Last calculated: {formatDateTime(breakdown.lastCalculatedAt)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <PriorityBadge priority={breakdown.overrideLevel || breakdown.level} />
          <span className="text-lg font-bold text-[#102A43]">
            {breakdown.overallScore}/100
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {breakdown.overrideLevel && (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-start gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
            <div>
              <p className="font-semibold">
                Reviewer Override Active: {breakdown.overrideLevel} (Calculated:{" "}
                {breakdown.level})
              </p>
              {breakdown.overrideReason && (
                <p className="mt-0.5 text-amber-800">
                  Reason: {breakdown.overrideReason}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="space-y-3">
          {factors.map((f) => (
            <div key={f.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#182230]">
                  {f.label}{" "}
                  <span className="text-[#64748B]">({f.weight} weight)</span>
                </span>
                <span className="font-semibold text-[#102A43]">{f.score}/100</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                <div
                  className={`h-full rounded-full ${f.color}`}
                  style={{ width: `${Math.min(100, Math.max(0, f.score))}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {breakdown.reasons.length > 0 && (
          <div className="rounded-md bg-[#F5F7FA] p-3 space-y-1.5">
            <p className="text-xs font-semibold text-[#102A43] flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-[#0D9488]" />
              Scoring Factors
            </p>
            <ul className="list-disc pl-4 space-y-0.5 text-xs text-[#64748B]">
              {breakdown.reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        {canOverride && onRequestOverride && (
          <div className="pt-1 flex justify-end">
            <Button variant="outline" size="sm" onClick={onRequestOverride}>
              Override Priority
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
