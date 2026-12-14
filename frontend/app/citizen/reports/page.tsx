"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Search } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PriorityBadge, StatusBadge } from "@/components/shared/status-badge";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { civicApi } from "@/lib/api/client";
import { ISSUE_CATEGORIES } from "@/lib/constants/civic";
import { formatDate } from "@/lib/utils";

export default function MyReportsPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");

  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ["complaints"],
    queryFn: () => civicApi.getComplaints(),
  });

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      if (category !== "All" && c.category !== category) return false;
      if (status !== "All" && c.status !== status) return false;
      if (
        search &&
        !c.title.toLowerCase().includes(search.toLowerCase()) &&
        !c.caseNumber.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [complaints, category, status, search]);

  return (
    <ProtectedRoute allowedRoles={["citizen"]}>
      <DashboardShell
        role="citizen"
        title="My Reports"
        breadcrumbs={[
          { label: "Citizen Portal", href: "/citizen" },
          { label: "My Reports" },
        ]}
      >
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
              <Input
                placeholder="Search by Case ID or title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-9 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs"
              >
                <option value="All">All Categories</option>
                {ISSUE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-9 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs"
              >
                <option value="All">All Statuses</option>
                <option value="Submitted">Submitted</option>
                <option value="In Progress">In Progress</option>
                <option value="Awaiting Verification">Awaiting Verification</option>
                <option value="Resolved">Resolved</option>
                <option value="Reopened">Reopened</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <LoadingSkeleton rows={4} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No matching reports"
              description="Try adjusting your search or filter criteria."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filtered.map((c) => (
                <Card key={c.id}>
                  <CardContent className="p-4 flex gap-4">
                    <img
                      src={c.imageUrl}
                      alt={c.title}
                      className="h-24 w-24 rounded-md object-cover border border-[#E2E8F0] shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-semibold text-[#102A43]">
                          {c.caseNumber}
                        </span>
                        <StatusBadge status={c.status} />
                        <PriorityBadge priority={c.priority} />
                      </div>
                      <h3 className="text-sm font-semibold text-[#102A43] truncate">
                        {c.title}
                      </h3>
                      <p className="text-xs text-[#64748B] flex items-center gap-1 truncate">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {c.location.address}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] text-[#94A3B8]">
                          {formatDate(c.createdAt)}
                        </span>
                        <Link href={`/citizen/cases/${c.id}`}>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </DashboardShell>
    </ProtectedRoute>
  );
}
