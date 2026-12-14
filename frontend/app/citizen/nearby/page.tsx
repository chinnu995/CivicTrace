"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PriorityBadge, StatusBadge } from "@/components/shared/status-badge";
import { CivicMap } from "@/components/maps/civic-map";
import { LoadingSkeleton } from "@/components/shared/states";
import { civicApi } from "@/lib/api/client";
import { formatDate } from "@/lib/utils";

export default function CitizenNearbyPage() {
  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ["public-complaints"],
    queryFn: () => civicApi.getPublicComplaints(),
  });

  return (
    <ProtectedRoute allowedRoles={["citizen"]}>
      <DashboardShell
        role="citizen"
        title="Nearby Issues"
        breadcrumbs={[
          { label: "Citizen Portal", href: "/citizen" },
          { label: "Nearby Issues" },
        ]}
      >
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#0D9488]" />
                Nearby Civic Infrastructure Issues
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CivicMap complaints={complaints} height="380px" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Reported Issues Around You ({complaints.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <LoadingSkeleton rows={3} />
              ) : (
                <div className="divide-y divide-[#F1F5F9]">
                  {complaints.map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#102A43]">
                            {c.caseNumber}
                          </span>
                          <StatusBadge status={c.status} />
                          <PriorityBadge priority={c.priority} />
                        </div>
                        <p className="text-sm font-semibold text-[#102A43]">
                          {c.title}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {c.location.address} · {formatDate(c.createdAt)}
                        </p>
                      </div>
                      <Link href={`/citizen/cases/${c.id}`}>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardShell>
    </ProtectedRoute>
  );
}
