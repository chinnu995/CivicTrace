"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Camera, MapPin } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PriorityBadge, StatusBadge } from "@/components/shared/status-badge";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { civicApi } from "@/lib/api/client";

export default function WorkerReopenedPage() {
  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ["complaints"],
    queryFn: () => civicApi.getComplaints(),
  });

  const list = complaints.filter((c) => c.status === "Reopened");

  return (
    <ProtectedRoute allowedRoles={["worker"]}>
      <DashboardShell
        role="worker"
        title="Reopened Cases"
        breadcrumbs={[{ label: "Field Worker", href: "/worker" }, { label: "Reopened Cases" }]}
      >
        {isLoading ? (
          <LoadingSkeleton rows={3} />
        ) : list.length === 0 ? (
          <EmptyState title="No reopened cases" description="Cases reopened by citizens or admins will appear here." />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {list.map((c) => (
              <Card key={c.id}>
                <CardContent className="p-4 space-y-3">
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
                  <Link href={`/worker/upload?caseId=${c.id}`}>
                    <Button variant="secondary" size="sm" className="w-full">
                      <Camera className="h-4 w-4" />
                      Re-upload Repair Evidence
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}
