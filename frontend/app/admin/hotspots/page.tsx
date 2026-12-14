"use client";

import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Flame } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CivicMap } from "@/components/maps/civic-map";
import { civicApi } from "@/lib/api/client";
import { ISSUE_CATEGORIES } from "@/lib/constants/civic";

export default function AdminHotspotsPage() {
  const [category, setCategory] = useState("All");
  const { data: complaints = [] } = useQuery({
    queryKey: ["complaints"],
    queryFn: () => civicApi.getComplaints(),
  });

  const filtered = useMemo(
    () =>
      complaints.filter((c) => category === "All" || c.category === category),
    [complaints, category]
  );

  const wardSummary = useMemo(() => {
    const map: Record<string, { total: number; unresolved: number }> = {};
    filtered.forEach((c) => {
      const ward = c.location.ward || "Central Ward";
      if (!map[ward]) map[ward] = { total: 0, unresolved: 0 };
      map[ward].total += 1;
      if (c.status !== "Resolved") map[ward].unresolved += 1;
    });
    return Object.entries(map);
  }, [filtered]);

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Hotspot Intelligence"
        breadcrumbs={[
          { label: "Admin Command Centre", href: "/admin" },
          { label: "Hotspot Intelligence" },
        ]}
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-[#DC2626]" />
                Geospatial Cluster Map
              </CardTitle>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-8 rounded-md border border-[#E2E8F0] bg-white px-2.5 text-xs"
              >
                <option value="All">All Categories</option>
                {ISSUE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </CardHeader>
            <CardContent>
              <CivicMap complaints={filtered} height="480px" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recurring Issue Areas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {wardSummary.map(([ward, stats]) => (
                <div
                  key={ward}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] p-3.5 space-y-1"
                >
                  <p className="text-sm font-semibold text-[#102A43]">{ward}</p>
                  <p className="text-xs text-[#64748B]">
                    Unique cases: <strong>{stats.total}</strong> · Unresolved:{" "}
                    <strong className="text-[#DC2626]">{stats.unresolved}</strong>
                  </p>
                  <p className="text-[11px] text-[#0D9488]">
                    Suggested: Schedule preventive ward inspection
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </DashboardShell>
    </ProtectedRoute>
  );
}
