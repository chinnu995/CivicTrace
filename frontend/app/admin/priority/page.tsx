"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { PriorityBreakdown } from "@/components/ai/priority-breakdown";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Textarea } from "@/components/ui/input";
import { LoadingSkeleton } from "@/components/shared/states";
import { civicApi } from "@/lib/api/client";
import { PriorityLevel } from "@/types/civic";

export default function AdminPriorityPage() {
  const queryClient = useQueryClient();
  const [overrideCaseId, setOverrideCaseId] = useState<string | null>(null);
  const [overrideLevel, setOverrideLevel] = useState<PriorityLevel>("Critical");
  const [overrideReason, setOverrideReason] = useState("");

  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ["complaints"],
    queryFn: () => civicApi.getComplaints(),
  });

  const overrideMutation = useMutation({
    mutationFn: () =>
      civicApi.overridePriority(overrideCaseId!, overrideLevel, overrideReason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["complaints"] });
      toast.success("Priority override recorded");
      setOverrideCaseId(null);
      setOverrideReason("");
    },
  });

  const sorted = [...complaints].sort(
    (a, b) => b.priorityBreakdown.overallScore - a.priorityBreakdown.overallScore
  );

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Explainable Priority Queue"
        breadcrumbs={[
          { label: "Admin Command Centre", href: "/admin" },
          { label: "Priority Queue" },
        ]}
      >
        {isLoading ? (
          <LoadingSkeleton rows={3} />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {sorted.map((c) => (
              <div key={c.id} className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <span className="font-mono text-xs font-bold text-[#102A43]">
                    {c.caseNumber} — {c.title}
                  </span>
                </div>
                <PriorityBreakdown
                  breakdown={c.priorityBreakdown}
                  canOverride
                  onRequestOverride={() => {
                    setOverrideCaseId(c.id);
                    setOverrideLevel(c.priority);
                  }}
                />
              </div>
            ))}
          </div>
        )}

        <ConfirmDialog
          open={!!overrideCaseId}
          onClose={() => setOverrideCaseId(null)}
          onConfirm={() => {
            if (!overrideReason.trim()) {
              toast.error("Justification is required for priority override.");
              return;
            }
            overrideMutation.mutate();
          }}
          title="Override Calculated Priority"
          description="Select the new priority level and provide an audit justification."
          confirmLabel="Apply Override"
          isLoading={overrideMutation.isPending}
        >
          <div className="space-y-3">
            <select
              value={overrideLevel}
              onChange={(e) => setOverrideLevel(e.target.value as PriorityLevel)}
              className="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-sm"
            >
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <Textarea
              placeholder="Justification for override..."
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
            />
          </div>
        </ConfirmDialog>
      </DashboardShell>
    </ProtectedRoute>
  );
}
