"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, Clock, CopyCheck, X } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { civicApi } from "@/lib/api/client";

export default function AdminDuplicatesPage() {
  const queryClient = useQueryClient();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const { data: duplicates = [], isLoading } = useQuery({
    queryKey: ["duplicates"],
    queryFn: () => civicApi.getDuplicates(),
  });

  const resolveMutation = useMutation({
    mutationFn: ({
      id,
      action,
    }: {
      id: string;
      action: "approved" | "rejected" | "deferred";
    }) => civicApi.resolveDuplicate(id, action),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["duplicates"] });
      toast.success(`Duplicate candidate ${vars.action}`);
      setConfirmId(null);
    },
  });

  const pending = duplicates.filter((d) => d.status === "pending");

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Duplicate Intelligence"
        breadcrumbs={[
          { label: "Admin Command Centre", href: "/admin" },
          { label: "Duplicate Intelligence" },
        ]}
      >
        {isLoading ? (
          <LoadingSkeleton rows={3} />
        ) : pending.length === 0 ? (
          <EmptyState
            title="No pending duplicate reviews"
            description="All detected duplicate candidates have been reviewed."
          />
        ) : (
          <div className="space-y-6">
            {pending.map((dup) => (
              <Card key={dup.id}>
                <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CopyCheck className="h-4 w-4 text-[#0D9488]" />
                    <CardTitle>
                      Similarity: {dup.overallSimilarityScore}% · Distance:{" "}
                      {dup.distanceMeters}m
                    </CardTitle>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setConfirmId(dup.id)}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve Grouping
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        resolveMutation.mutate({ id: dup.id, action: "rejected" })
                      }
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject Match
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        resolveMutation.mutate({ id: dup.id, action: "deferred" })
                      }
                    >
                      <Clock className="h-3.5 w-3.5" />
                      Review Later
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {[
                    { label: "Original / Canonical Case", data: dup.canonicalCase },
                    { label: "Potential Duplicate Case", data: dup.duplicateCase },
                  ].map((side) => (
                    <div
                      key={side.label}
                      className="rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                          {side.label}
                        </span>
                        <StatusBadge status={side.data.status} />
                      </div>
                      <img
                        src={side.data.imageUrl}
                        alt={side.data.title}
                        className="h-40 w-full rounded-md object-cover border border-[#E2E8F0]"
                      />
                      <p className="font-mono text-xs font-semibold text-[#102A43]">
                        {side.data.caseNumber} · {side.data.category}
                      </p>
                      <p className="text-sm font-semibold text-[#102A43]">
                        {side.data.title}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {side.data.location.address} ·{" "}
                        {side.data.supportingReportsCount} supporting citizen(s)
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <ConfirmDialog
          open={!!confirmId}
          onClose={() => setConfirmId(null)}
          onConfirm={() => {
            if (confirmId) {
              resolveMutation.mutate({ id: confirmId, action: "approved" });
            }
          }}
          title="Confirm Duplicate Grouping"
          description="Original citizen reports and photographic evidence will be preserved in the system. The duplicate will be linked to the canonical case."
          confirmLabel="Approve Grouping"
          isLoading={resolveMutation.isPending}
        />
      </DashboardShell>
    </ProtectedRoute>
  );
}
