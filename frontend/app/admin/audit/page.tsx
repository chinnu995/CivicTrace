"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { civicApi } from "@/lib/api/client";
import { formatDateTime } from "@/lib/utils";

export default function AdminAuditPage() {
  const { data: complaints = [] } = useQuery({
    queryKey: ["complaints"],
    queryFn: () => civicApi.getComplaints(),
  });

  const allEvents = complaints
    .flatMap((c) =>
      c.timeline.map((ev) => ({ ...ev, caseNumber: c.caseNumber }))
    )
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Digital Audit Trail"
        breadcrumbs={[
          { label: "Admin Command Centre", href: "/admin" },
          { label: "Audit Trail" },
        ]}
      >
        <Card>
          <CardHeader>
            <CardTitle>Read-Only Chronological Audit Log</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                <tr>
                  <th className="py-2.5 pr-4 font-semibold">Event ID</th>
                  <th className="py-2.5 pr-4 font-semibold">Case</th>
                  <th className="py-2.5 pr-4 font-semibold">Action</th>
                  <th className="py-2.5 pr-4 font-semibold">Actor</th>
                  <th className="py-2.5 font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {allEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-[#F5F7FA]">
                    <td className="py-3 pr-4 font-mono text-[#64748B]">
                      {ev.id}
                    </td>
                    <td className="py-3 pr-4 font-mono font-semibold text-[#102A43]">
                      {ev.caseNumber}
                    </td>
                    <td className="py-3 pr-4 font-medium text-[#182230]">
                      {ev.title}
                    </td>
                    <td className="py-3 pr-4 text-[#64748B]">
                      {ev.actorName} ({ev.actorRole})
                    </td>
                    <td className="py-3 text-[#64748B]">
                      {formatDateTime(ev.timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </DashboardShell>
    </ProtectedRoute>
  );
}
