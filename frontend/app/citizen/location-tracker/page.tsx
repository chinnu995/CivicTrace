"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CivicMap } from "@/components/maps/civic-map";
import { SmartLocationSearch } from "@/components/maps/smart-location-search";
import { PriorityBadge, StatusBadge } from "@/components/shared/status-badge";
import { civicApi } from "@/lib/api/client";
import { Complaint } from "@/types/civic";
import { formatDateTime } from "@/lib/utils";

export default function CitizenLocationTrackerPage() {
  const [selectedCase, setSelectedCase] = useState<Complaint | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([14.4644, 75.9218]);

  const { data: complaints = [] } = useQuery({
    queryKey: ["complaints"],
    queryFn: () => civicApi.getComplaints(),
  });

  return (
    <ProtectedRoute allowedRoles={["citizen"]}>
      <DashboardShell
        role="citizen"
        title="Location Tracker"
        breadcrumbs={[
          { label: "Citizen Portal", href: "/citizen" },
          { label: "Location Tracker" },
        ]}
      >
        <div className="space-y-6">
          <SmartLocationSearch
            onSelectLocation={(loc) => setMapCenter([loc.lat, loc.lng])}
          />
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#0D9488]" />
                Live Civic Location Tracker
              </CardTitle>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#64748B]">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
                  Critical/High
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#EA580C]" />
                  Assigned
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
                  In Progress
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#9333EA]" />
                  Awaiting Verify
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" />
                  Verified
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <CivicMap
                complaints={complaints}
                center={mapCenter}
                height="420px"
                onSelectCase={(c) => setSelectedCase(c)}
              />
            </CardContent>
          </Card>

          {selectedCase && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-[#102A43]">
                    {selectedCase.caseNumber}
                  </span>
                  <CardTitle className="mt-1">{selectedCase.title}</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={selectedCase.status} />
                  <PriorityBadge priority={selectedCase.priority} />
                </div>
              </CardHeader>
              <CardContent className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-[#64748B]">
                <div className="space-y-1">
                  <p>
                    <strong>Category:</strong> {selectedCase.category}
                  </p>
                  <p>
                    <strong>Address:</strong> {selectedCase.location.address}
                  </p>
                  <p>
                    <strong>Department:</strong>{" "}
                    {selectedCase.departmentName || "Pending Assignment"}
                  </p>
                  <p>
                    <strong>Last Updated:</strong>{" "}
                    {formatDateTime(selectedCase.updatedAt)}
                  </p>
                </div>
                <Link href={`/citizen/cases/${selectedCase.id}`}>
                  <Button variant="secondary" size="sm">
                    View Complaint Details
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </DashboardShell>
    </ProtectedRoute>
  );
}
