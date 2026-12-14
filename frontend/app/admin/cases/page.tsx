"use client";

import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Search } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PriorityBadge, StatusBadge } from "@/components/shared/status-badge";
import { LoadingSkeleton } from "@/components/shared/states";
import { civicApi } from "@/lib/api/client";
import { formatDate } from "@/lib/utils";
import { ComplaintStatus } from "@/types/civic";

export default function AdminCasesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ["complaints"],
    queryFn: () => civicApi.getComplaints(),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ComplaintStatus }) =>
      civicApi.updateComplaintStatus(id, status, "Updated by municipal reviewer"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["complaints"] });
      toast.success("Case status updated");
    },
  });

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      if (
        search &&
        !c.caseNumber.toLowerCase().includes(search.toLowerCase()) &&
        !c.title.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [complaints, search, statusFilter]);

  const exportCsv = () => {
    const headers = ["Case ID", "Category", "Title", "Priority", "Status", "Score"];
    const rows = filtered.map((c) => [
      c.caseNumber,
      c.category,
      `"${c.title.replace(/"/g, '""')}"`,
      c.priority,
      c.status,
      c.priorityBreakdown.overallScore,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "civictrace-cases.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported cases to CSV");
  };

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="All Civic Cases"
        breadcrumbs={[
          { label: "Admin Command Centre", href: "/admin" },
          { label: "All Civic Cases" },
        ]}
      >
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
              <Input
                placeholder="Search Case ID or title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs"
              >
                <option value="All">All Statuses</option>
                <option value="Submitted">Submitted</option>
                <option value="Under Review">Under Review</option>
                <option value="Assigned">Assigned</option>
                <option value="In Progress">In Progress</option>
                <option value="Awaiting Verification">Awaiting Verification</option>
                <option value="Resolved">Resolved</option>
              </select>
              <Button variant="outline" size="sm" onClick={exportCsv}>
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </Button>
            </div>
          </div>

          <Card>
            <CardContent className="p-0 overflow-x-auto">
              {isLoading ? (
                <div className="p-4">
                  <LoadingSkeleton rows={4} />
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E2E8F0] bg-[#F5F7FA] text-[#64748B]">
                    <tr>
                      <th className="p-3.5 font-semibold">Case ID</th>
                      <th className="p-3.5 font-semibold">Category & Title</th>
                      <th className="p-3.5 font-semibold">Score</th>
                      <th className="p-3.5 font-semibold">Priority</th>
                      <th className="p-3.5 font-semibold">Status</th>
                      <th className="p-3.5 font-semibold">Submitted</th>
                      <th className="p-3.5 font-semibold">Quick Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {filtered.map((c) => (
                      <tr key={c.id} className="hover:bg-[#F5F7FA]">
                        <td className="p-3.5 font-mono font-semibold text-[#102A43]">
                          {c.caseNumber}
                        </td>
                        <td className="p-3.5">
                          <p className="font-semibold text-[#102A43]">{c.title}</p>
                          <p className="text-[11px] text-[#64748B]">{c.category}</p>
                        </td>
                        <td className="p-3.5 font-bold">
                          {c.priorityBreakdown.overallScore}/100
                        </td>
                        <td className="p-3.5">
                          <PriorityBadge priority={c.priority} />
                        </td>
                        <td className="p-3.5">
                          <StatusBadge status={c.status} />
                        </td>
                        <td className="p-3.5 text-[#64748B]">
                          {formatDate(c.createdAt)}
                        </td>
                        <td className="p-3.5">
                          {c.status === "Submitted" || c.status === "Under Review" ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                statusMutation.mutate({
                                  id: c.id,
                                  status: "Approved",
                                })
                              }
                            >
                              Approve
                            </Button>
                          ) : (
                            <span className="text-[#94A3B8]">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardShell>
    </ProtectedRoute>
  );
}
