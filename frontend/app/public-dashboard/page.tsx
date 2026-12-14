"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CheckCircle2, FileText, MapPin, ShieldCheck, Wrench } from "lucide-react";
import { CivicLogo } from "@/components/shared/civic-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/shared/stat-card";
import { PriorityBadge, StatusBadge } from "@/components/shared/status-badge";
import { CivicMap } from "@/components/maps/civic-map";
import { civicApi } from "@/lib/api/client";
import { ISSUE_CATEGORIES } from "@/lib/constants/civic";
import { formatDate } from "@/lib/utils";

export default function PublicDashboardPage() {
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const { data: stats } = useQuery({
    queryKey: ["public-stats"],
    queryFn: () => civicApi.getPublicStats(),
  });

  const { data: complaints = [] } = useQuery({
    queryKey: ["public-complaints"],
    queryFn: () => civicApi.getPublicComplaints(),
  });

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      if (categoryFilter !== "All" && c.category !== categoryFilter) return false;
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      return true;
    });
  }, [complaints, categoryFilter, statusFilter]);

  const categoryChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    complaints.forEach((c) => {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [complaints]);

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#182230]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <CivicLogo size="sm" />
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="outline" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/citizen/report">
              <Button variant="secondary" size="sm">
                Report an Issue
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#102A43]">
              Public Civic Intelligence Dashboard
            </h1>
            <p className="text-xs text-[#64748B]">
              Sanitised, transparent infrastructure data. No login required.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="h-9 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#182230]"
            >
              <option value="All">All Categories</option>
              {ISSUE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="h-9 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#182230]"
            >
              <option value="All">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="In Progress">In Progress</option>
              <option value="Awaiting Verification">Awaiting Verification</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            title="Total Public Cases"
            value={stats?.totalReported ?? 0}
            icon={FileText}
          />
          <StatCard
            title="Active Issues"
            value={stats?.activeIssues ?? 0}
            icon={Wrench}
            tone="warning"
          />
          <StatCard
            title="Resolved Cases"
            value={stats?.casesResolved ?? 0}
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            title="Citizen-Verified"
            value={stats?.citizenVerifiedResolutions ?? 0}
            subtitle={`${stats?.publicResolutionRate ?? 0}% resolution rate`}
            icon={ShieldCheck}
            tone="teal"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#0D9488]" />
                Interactive Civic Map ({filtered.length} cases shown)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CivicMap complaints={filtered} height="380px" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Category Distribution</CardTitle>
            </CardHeader>
            <CardContent className="h-[380px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={110}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip />
                  <Bar dataKey="count" fill="#173B57" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Public Case Feed (Sanitised)</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                <tr>
                  <th className="py-2.5 pr-4 font-semibold">Case ID</th>
                  <th className="py-2.5 pr-4 font-semibold">Issue</th>
                  <th className="py-2.5 pr-4 font-semibold">Category</th>
                  <th className="py-2.5 pr-4 font-semibold">Priority</th>
                  <th className="py-2.5 pr-4 font-semibold">Status</th>
                  <th className="py-2.5 font-semibold">Reported</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F5F7FA]">
                    <td className="py-3 pr-4 font-mono font-medium text-[#102A43]">
                      {c.caseNumber}
                    </td>
                    <td className="py-3 pr-4 font-medium text-[#182230]">
                      {c.title}
                    </td>
                    <td className="py-3 pr-4 text-[#64748B]">{c.category}</td>
                    <td className="py-3 pr-4">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-3 text-[#64748B]">
                      {formatDate(c.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
