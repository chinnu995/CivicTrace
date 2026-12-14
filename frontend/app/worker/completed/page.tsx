"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Card, CardContent } from "@/components/ui/card";
import { PriorityBadge, StatusBadge } from "@/components/shared/status-badge";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { civicApi } from "@/lib/api/client";

export default function WorkerCompletedPage() {
  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ["complaints"],
    queryFn: () => civicApi.getComplaints(),
  });

  const list = complaints.filter((c) => c.status === "Resolved");

  return (
    <ProtectedRoute allowedRoles={["worker"]}>
      <DashboardShell
        role="worker"
        title="Completed Work"
        breadcrumbs={[{ label: "Field Worker", href: "/worker" }, { label: "Completed Work" }]}
      >
        {isLoading ? (
          <LoadingSkeleton rows={3} />
        ) : list.length === 0 ? (
          <EmptyState title="No completed work yet" description="Citizen-verified completed repairs will appear here." />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {list.map((c) => (
              <Card key={c.id}>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold">{c.caseNumber}</span>
                    <StatusBadge status={c.status} />
                    <PriorityBadge priority={c.priority} />
                  </div>
                  <h3 className="text-sm font-semibold text-[#102A43]">{c.title}</h3>
                  <p className="text-xs text-[#64748B] flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {c.location.address}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}
