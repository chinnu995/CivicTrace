"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  PlusCircle,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PriorityBadge, StatusBadge } from "@/components/shared/status-badge";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { useAuth } from "@/lib/auth/auth-context";
import { civicApi } from "@/lib/api/client";
import { formatDate } from "@/lib/utils";

export default function CitizenOverviewPage() {
  const { user } = useAuth();

  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ["complaints"],
    queryFn: () => civicApi.getComplaints(),
  });

  const myReports = complaints.filter(
    (c) => !user || c.citizenId === user.id || c.citizenId === "usr-cit-01"
  );
  const openCount = myReports.filter(
    (c) => !["Resolved", "Rejected", "Merged"].includes(c.status)
  ).length;
  const inProgressCount = myReports.filter(
    (c) => c.status === "In Progress" || c.status === "Assigned"
  ).length;
  const awaitingVerification = myReports.filter(
    (c) => c.status === "Awaiting Verification"
  );
  const verifiedCount = myReports.filter((c) => c.status === "Resolved").length;

  return (
    <ProtectedRoute allowedRoles={["citizen"]}>
      <DashboardShell
        role="citizen"
        title="Citizen Overview"
        breadcrumbs={[{ label: "Citizen Portal" }, { label: "Overview" }]}
      >
        <div className="space-y-6">
          {/* Welcome Banner */}
          <div className="flex flex-col gap-4 rounded-lg border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#102A43]">
                Welcome back, {user?.name || "Citizen"}
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Track your submitted infrastructure reports, verify completed
                repairs, and monitor your neighbourhood.
              </p>
            </div>
            <Link href="/citizen/report">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                <PlusCircle className="h-4 w-4" />
                Report an Issue
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <StatCard
              title="Total Reports"
              value={myReports.length}
              icon={FileText}
            />
            <StatCard
              title="Open Complaints"
              value={openCount}
              icon={Clock}
              tone="info"
            />
            <StatCard
              title="In Progress"
              value={inProgressCount}
              icon={Wrench}
              tone="warning"
            />
            <StatCard
              title="Awaiting Verification"
              value={awaitingVerification.length}
              icon={CheckCircle2}
              tone="teal"
            />
            <StatCard
              title="Verified Resolutions"
              value={verifiedCount}
              icon={ShieldCheck}
              tone="success"
            />
          </div>

          {/* Pending Verification Alert */}
          {awaitingVerification.length > 0 && (
            <Card className="border-purple-200 bg-purple-50/40">
              <CardHeader>
                <CardTitle className="text-purple-900">
                  Action Required: Pending Repair Verifications (
                  {awaitingVerification.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {awaitingVerification.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-col gap-3 rounded-md border border-purple-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#102A43]">
                          {c.caseNumber}
                        </span>
                        <StatusBadge status={c.status} />
                      </div>
                      <p className="mt-1 text-sm font-semibold text-[#102A43]">
                        {c.title}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {c.departmentName} · Repaired on {formatDate(c.updatedAt)}
                      </p>
                    </div>
                    <Link href={`/citizen/cases/${c.id}`}>
                      <Button variant="secondary" size="sm">
                        Verify Repair
                      </Button>
                    </Link>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Recent Complaints */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Complaints</CardTitle>
              <Link
                href="/citizen/reports"
                className="text-xs font-semibold text-[#0D9488] hover:underline"
              >
                View All
              </Link>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <LoadingSkeleton rows={3} />
              ) : myReports.length === 0 ? (
                <EmptyState
                  title="No reports submitted yet"
                  description="Report a civic infrastructure issue to start tracking its resolution."
                  action={
                    <Link href="/citizen/report">
                      <Button size="sm">Report an Issue</Button>
                    </Link>
                  }
                />
              ) : (
                <div className="divide-y divide-[#F1F5F9]">
                  {myReports.slice(0, 5).map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={c.imageUrl}
                          alt={c.title}
                          className="h-14 w-14 rounded-md object-cover border border-[#E2E8F0] shrink-0"
                        />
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
                          <p className="text-xs text-[#64748B] flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {c.location.address} · {formatDate(c.createdAt)}
                          </p>
                        </div>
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
