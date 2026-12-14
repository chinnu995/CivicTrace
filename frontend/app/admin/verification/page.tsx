"use client";

import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { BeforeAfterComparison } from "@/components/evidence/before-after-comparison";
import { Button } from "@/components/ui/button";
import { StatusBadge, PriorityBadge } from "@/components/shared/status-badge";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { civicApi } from "@/lib/api/client";

export default function AdminVerificationPage() {
  const queryClient = useQueryClient();
  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ["complaints"],
    queryFn: () => civicApi.getComplaints(),
  });

  const decisionMutation = useMutation({
    mutationFn: ({
      id,
      status,
      reason,
    }: {
      id: string;
      status: "Awaiting Verification" | "In Progress";
      reason: string;
    }) => civicApi.updateComplaintStatus(id, status, reason),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["complaints"] });
      toast.success(
        vars.status === "Awaiting Verification"
          ? "Approved! Sent to Citizen for final verification."
          : "Returned to Field Worker for re-repair."
      );
    },
  });

  const withEvidence = complaints.filter(
    (c) => c.repairEvidence && c.repairEvidence.length > 0
  );

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Repair Verification"
        breadcrumbs={[
          { label: "Admin Command Centre", href: "/admin" },
          { label: "Repair Verification" },
        ]}
      >
        {isLoading ? (
          <LoadingSkeleton rows={3} />
        ) : withEvidence.length === 0 ? (
          <EmptyState
            title="No repair evidence submitted yet"
            description="Submitted before-and-after repair evidence will appear here for review."
          />
        ) : (
          <div className="space-y-6">
            {withEvidence.map((c) => (
              <div key={c.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#102A43]">
                      {c.caseNumber}
                    </span>
                    <span className="text-sm font-semibold text-[#102A43]">
                      {c.title}
                    </span>
                    <StatusBadge status={c.status} />
                    <PriorityBadge priority={c.priority} />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={decisionMutation.isPending}
                      onClick={() =>
                        decisionMutation.mutate({
                          id: c.id,
                          status: "Awaiting Verification",
                          reason: "Government officer approved repair evidence and sent to citizen.",
                        })
                      }
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve & Send to Citizen
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={decisionMutation.isPending}
                      onClick={() =>
                        decisionMutation.mutate({
                          id: c.id,
                          status: "In Progress",
                          reason: "Government officer returned repair to field worker.",
                        })
                      }
                    >
                      <RotateCcw className="h-4 w-4" />
                      Return to Worker
                    </Button>
                  </div>
                </div>
                {c.repairEvidence!.map((ev) => (
                  <BeforeAfterComparison key={ev.id} evidence={ev} />
                ))}
              </div>
            ))}
          </div>
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}
