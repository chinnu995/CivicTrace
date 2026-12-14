"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge, PriorityBadge } from "@/components/shared/status-badge";
import { BeforeAfterComparison } from "@/components/evidence/before-after-comparison";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { civicApi } from "@/lib/api/client";

export default function CitizenVerifyPage() {
  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ["complaints"],
    queryFn: () => civicApi.getComplaints(),
  });

  const pending = complaints.filter(
    (c) => c.status === "Awaiting Verification"
  );

  return (
    <ProtectedRoute allowedRoles={["citizen"]}>
      <DashboardShell
        role="citizen"
        title="Verify Repairs"
        breadcrumbs={[
          { label: "Citizen Portal", href: "/citizen" },
          { label: "Verify Repairs" },
        ]}
      >
        {isLoading ? (
          <LoadingSkeleton rows={3} />
        ) : pending.length === 0 ? (
          <EmptyState
            title="No repairs awaiting your verification"
            description="When a field worker completes a repair on your reported issue, it will appear here for your confirmation."
          />
        ) : (
          <div className="space-y-6">
            {pending.map((c) => (
              <Card key={c.id} className="border-purple-200">
                <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#102A43]">
                        {c.caseNumber}
                      </span>
                      <StatusBadge status={c.status} />
                      <PriorityBadge priority={c.priority} />
                    </div>
                    <CardTitle>{c.title}</CardTitle>
                  </div>
                  <Link href={`/citizen/cases/${c.id}`}>
                    <Button variant="secondary" size="sm">
                      <CheckCircle2 className="h-4 w-4" />
                      Confirm or Reopen
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent>
                  {c.repairEvidence &&
                    c.repairEvidence.map((ev) => (
                      <BeforeAfterComparison key={ev.id} evidence={ev} />
                    ))}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}
