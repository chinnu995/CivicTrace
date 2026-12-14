"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Building2, Users } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSkeleton } from "@/components/shared/states";
import { civicApi } from "@/lib/api/client";

export default function AdminDepartmentsPage() {
  const { data: departments = [], isLoading } = useQuery({
    queryKey: ["departments"],
    queryFn: () => civicApi.getDepartments(),
  });

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Departments & Routing"
        breadcrumbs={[
          { label: "Admin Command Centre", href: "/admin" },
          { label: "Departments" },
        ]}
      >
        {isLoading ? (
          <LoadingSkeleton rows={3} />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {departments.map((d) => (
              <Card key={d.id}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-[#173B57]" />
                    {d.name}
                  </CardTitle>
                  <span className="font-mono text-xs font-semibold text-[#64748B]">
                    {d.code}
                  </span>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div className="rounded bg-[#F5F7FA] p-2">
                      <p className="text-[#64748B]">Workers</p>
                      <p className="font-bold text-[#102A43] flex items-center justify-center gap-1">
                        <Users className="h-3 w-3" />
                        {d.activeWorkers}
                      </p>
                    </div>
                    <div className="rounded bg-[#F5F7FA] p-2">
                      <p className="text-[#64748B]">Pending</p>
                      <p className="font-bold text-[#D97706]">{d.pendingCases}</p>
                    </div>
                    <div className="rounded bg-[#F5F7FA] p-2">
                      <p className="text-[#64748B]">Resolved</p>
                      <p className="font-bold text-[#16A34A]">{d.resolvedCases}</p>
                    </div>
                    <div className="rounded bg-[#F5F7FA] p-2">
                      <p className="text-[#64748B]">Overdue</p>
                      <p className="font-bold text-[#DC2626]">{d.overdueCases}</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Resolution Rate</span>
                      <span className="font-semibold text-[#102A43]">
                        {d.resolutionRate}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                      <div
                        className="h-full bg-[#0D9488]"
                        style={{ width: `${d.resolutionRate}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}
