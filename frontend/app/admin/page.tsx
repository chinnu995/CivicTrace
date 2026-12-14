"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CopyCheck,
  FileText,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PriorityBadge, StatusBadge } from "@/components/shared/status-badge";
import { CivicMap } from "@/components/maps/civic-map";
import { Button } from "@/components/ui/button";
import { civicApi } from "@/lib/api/client";

export default function AdminOverviewPage() {
  const { data: complaints = [] } = useQuery({
    queryKey: ["complaints"],
    queryFn: () => civicApi.getComplaints(),
  });

  const { data: departments = [] } = useQuery({
    queryKey: ["departments"],
    queryFn: () => civicApi.getDepartments(),
  });

  const { data: duplicates = [] } = useQuery({
    queryKey: ["duplicates"],
    queryFn: () => civicApi.getDuplicates(),
  });

  const criticalCount = complaints.filter((c) => c.priority === "Critical").length;
  const awaitingVerif = complaints.filter(
    (c) => c.status === "Awaiting Verification"
  ).length;
  const resolvedCount = complaints.filter((c) => c.status === "Resolved").length;
  const activeCount = complaints.length - resolvedCount;

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Municipal Intelligence Overview"
        breadcrumbs={[{ label: "Admin Command Centre" }, { label: "Overview" }]}
      >
        <div className="space-y-6">
          {/* KPI Grid */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              title="Total Civic Cases"
              value={complaints.length}
              icon={FileText}
            />
            <StatCard
              title="Active Cases"
              value={activeCount}
              icon={Wrench}
              tone="info"
            />
            <StatCard
              title="Critical Issues"
              value={criticalCount}
              icon={AlertTriangle}
              tone="danger"
            />
            <StatCard
              title="Awaiting Verification"
              value={awaitingVerif}
              icon={Clock}
              tone="warning"
            />
            <StatCard
              title="Resolved Cases"
              value={resolvedCount}
              icon={CheckCircle2}
              tone="success"
            />
            <StatCard
              title="Pending Duplicate Reviews"
              value={duplicates.filter((d) => d.status === "pending").length}
              icon={CopyCheck}
              tone="teal"
            />
            <StatCard
              title="Active Departments"
              value={departments.length}
              icon={ShieldCheck}
            />
            <StatCard
              title="Avg Resolution Rate"
              value={
                departments.length
                  ? `${Math.round(
                      departments.reduce((a, b) => a + b.resolutionRate, 0) /
                        departments.length
                    )}%`
                  : "0%"
              }
              icon={CheckCircle2}
              tone="teal"
            />
          </div>

          {/* Map & Department Workload */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Infrastructure Hotspot Map</CardTitle>
                <Link
                  href="/admin/hotspots"
                  className="text-xs font-semibold text-[#0D9488] hover:underline"
                >
                  Open Hotspot Intelligence
                </Link>
              </CardHeader>
              <CardContent>
                <CivicMap complaints={complaints} height="340px" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Department Workload</CardTitle>
              </CardHeader>
              <CardContent className="h-[340px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={departments}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="code" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="pendingCases" name="Pending" fill="#D97706" />
                    <Bar dataKey="resolvedCases" name="Resolved" fill="#0D9488" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Critical Issue Queue */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Critical & High-Priority Queue</CardTitle>
              <Link href="/admin/cases">
                <Button variant="outline" size="sm">
                  Manage All Cases
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                  <tr>
                    <th className="py-2.5 pr-4 font-semibold">Case ID</th>
                    <th className="py-2.5 pr-4 font-semibold">Issue</th>
                    <th className="py-2.5 pr-4 font-semibold">Score</th>
                    <th className="py-2.5 pr-4 font-semibold">Priority</th>
                    <th className="py-2.5 pr-4 font-semibold">Status</th>
                    <th className="py-2.5 font-semibold">Department</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {complaints.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F5F7FA]">
                      <td className="py-3 pr-4 font-mono font-semibold text-[#102A43]">
                        {c.caseNumber}
                      </td>
                      <td className="py-3 pr-4 font-medium">{c.title}</td>
                      <td className="py-3 pr-4 font-bold text-[#102A43]">
                        {c.priorityBreakdown.overallScore}/100
                      </td>
                      <td className="py-3 pr-4">
                        <PriorityBadge priority={c.priority} />
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="py-3 text-[#64748B]">
                        {c.departmentName || "Unassigned"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      </DashboardShell>
    </ProtectedRoute>
  );
}
