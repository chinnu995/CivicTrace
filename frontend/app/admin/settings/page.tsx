"use client";

import React from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminSettingsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Platform Settings"
        breadcrumbs={[
          { label: "Admin Command Centre", href: "/admin" },
          { label: "Settings" },
        ]}
      >
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Municipal Command Centre Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-[#64748B]">
            <p>
              <strong className="text-[#102A43]">Priority Weights:</strong> Damage
              Severity (40%), Public Safety Risk (30%), Repeat Reports (20%),
              Waiting Time (10%).
            </p>
            <p>
              <strong className="text-[#102A43]">Duplicate Threshold:</strong>{" "}
              Geospatial radius 50m + visual similarity &ge; 80%.
            </p>
            <p>
              <strong className="text-[#102A43]">Closure Policy:</strong>{" "}
              Citizen-Verified Closure required before marking any case Resolved.
            </p>
          </CardContent>
        </Card>
      </DashboardShell>
    </ProtectedRoute>
  );
}
