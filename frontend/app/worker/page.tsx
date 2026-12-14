"use client";

import React from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Activity,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  MapPin,
  Wrench,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PriorityBadge, StatusBadge } from "@/components/shared/status-badge";
import { LoadingSkeleton } from "@/components/shared/states";
import { civicApi } from "@/lib/api/client";
import { formatDate } from "@/lib/utils";

export default function WorkerOverviewPage() {
  const queryClient = useQueryClient();
  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ["complaints"],
    queryFn: () => civicApi.getComplaints(),
  });

  const startMutation = useMutation({
    mutationFn: (id: string) =>
      civicApi.updateComplaintStatus(id, "In Progress", "Field crew started repair"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["complaints"] });
      toast.success("Repair marked as In Progress");
    },
  });

  const assignments = complaints.filter(
    (c) => c.assignedWorkerId || c.status === "Assigned" || c.status === "In Progress"
  );
  const criticalCount = assignments.filter((c) => c.priority === "Critical").length;
  const inProgressCount = assignments.filter((c) => c.status === "In Progress").length;
  const awaitingVerif = assignments.filter(
    (c) => c.status === "Awaiting Verification"
  ).length;
  const completedCount = assignments.filter((c) => c.status === "Resolved").length;

  return (
    <ProtectedRoute allowedRoles={["worker"]}>
      <DashboardShell
        role="worker"
        title="Field Worker Portal"
        breadcrumbs={[{ label: "Field Worker" }, { label: "Overview" }]}
      >
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <StatCard title="Assignments" value={assignments.length} icon={Wrench} />
            <StatCard
              title="Critical"
              value={criticalCount}
              icon={AlertTriangle}
              tone="danger"
            />
            <StatCard
              title="In Progress"
              value={inProgressCount}
              icon={Activity}
              tone="warning"
            />
            <StatCard
              title="Awaiting Verify"
              value={awaitingVerif}
              icon={Clock}
              tone="info"
            />
            <StatCard
              title="Completed"
              value={completedCount}
              icon={CheckCircle2}
              tone="success"
            />
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-bold text-[#102A43]">
              Active Field Assignments
            </h2>
            {isLoading ? (
              <LoadingSkeleton rows={3} />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {assignments.map((c) => (
                  <Card key={c.id}>
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-xs font-bold text-[#102A43]">
                              {c.caseNumber}
                            </span>
                            <StatusBadge status={c.status} />
                            <PriorityBadge priority={c.priority} />
                          </div>
                          <h3 className="text-sm font-semibold text-[#102A43]">
                            {c.title}
                          </h3>
                        </div>
                        <img
                          src={c.imageUrl}
                          alt={c.title}
                          className="h-16 w-16 rounded-md object-cover border border-[#E2E8F0] shrink-0"
                        />
                      </div>

                      <p className="text-xs text-[#64748B] flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {c.location.address}
                      </p>

                      {c.dueDate && (
                        <p className="text-[11px] text-[#94A3B8]">
                          Target SLA: {formatDate(c.dueDate)}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-2 pt-1">
                        {c.status === "Assigned" && (
                          <Button
                            size="lg"
                            className="flex-1"
                            onClick={() => startMutation.mutate(c.id)}
                          >
                            Start Repair
                          </Button>
                        )}
                        {c.status === "In Progress" && (
                          <Link href={`/worker/upload?caseId=${c.id}`} className="flex-1">
                            <Button variant="secondary" size="lg" className="w-full">
                              <Camera className="h-4 w-4" />
                              Upload Repair Evidence
                            </Button>
                          </Link>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </DashboardShell>
    </ProtectedRoute>
  );
}
