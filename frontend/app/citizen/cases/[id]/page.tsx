"use client";

import React, { Suspense, useState } from "react";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle2, MapPin, Printer, RotateCcw } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { PriorityBadge, StatusBadge } from "@/components/shared/status-badge";
import { PriorityBreakdown } from "@/components/ai/priority-breakdown";
import { BeforeAfterComparison } from "@/components/evidence/before-after-comparison";
import { ComplaintTimeline } from "@/components/shared/complaint-timeline";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState, LoadingSkeleton } from "@/components/shared/states";
import { CivicMap } from "@/components/maps/civic-map";
import { civicApi } from "@/lib/api/client";
import { formatDateTime } from "@/lib/utils";

function CitizenCaseDetailContent() {
  const params = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [reopenOpen, setReopenOpen] = useState(false);
  const [rejectionCategory, setRejectionCategory] = useState("Problem not resolved");
  const [reopenReason, setReopenReason] = useState("");

  const { data: complaint, isLoading } = useQuery({
    queryKey: ["complaint", params.id],
    queryFn: () => civicApi.getComplaintById(params.id),
  });

  const verifyMutation = useMutation({
    mutationFn: () =>
      civicApi.updateComplaintStatus(
        params.id,
        "Resolved",
        "Citizen confirmed satisfactory resolution."
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["complaint", params.id] });
      queryClient.invalidateQueries({ queryKey: ["complaints"] });
      toast.success("Resolution verified! Case closed.");
      setConfirmOpen(false);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Verification failed");
    },
  });

  const reopenMutation = useMutation({
    mutationFn: () =>
      civicApi.updateComplaintStatus(
        params.id,
        "Reopened",
        `${rejectionCategory}: ${reopenReason}`
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["complaint", params.id] });
      queryClient.invalidateQueries({ queryKey: ["complaints"] });
      toast.success("Complaint reopened for further action.");
      setReopenOpen(false);
      setReopenReason("");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Reopen failed");
    },
  });

  return (
    <ProtectedRoute allowedRoles={["citizen"]}>
      <DashboardShell
        role="citizen"
        title={complaint ? `Case ${complaint.caseNumber}` : "Case Details"}
        breadcrumbs={[
          { label: "Citizen Portal", href: "/citizen" },
          { label: "My Reports", href: "/citizen/reports" },
          { label: complaint?.caseNumber || "Details" },
        ]}
      >
        {isLoading ? (
          <LoadingSkeleton rows={4} />
        ) : !complaint ? (
          <ErrorState message="Complaint record not found." />
        ) : (
          <div className="space-y-6">
            {/* Header */}
            <Card>
              <CardContent className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#102A43]">
                      {complaint.caseNumber}
                    </span>
                    <StatusBadge status={complaint.status} />
                    <PriorityBadge priority={complaint.priority} />
                  </div>
                  <h2 className="text-lg font-bold text-[#102A43]">
                    {complaint.title}
                  </h2>
                  <p className="text-xs text-[#64748B] flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {complaint.location.address} · Reported{" "}
                    {formatDateTime(complaint.createdAt)}
                  </p>
                </div>
                <div className="text-xs text-[#64748B] space-y-2">
                  <div>
                    <p>
                      <strong>Department:</strong>{" "}
                      {complaint.departmentName || "Pending Assignment"}
                    </p>
                    <p>
                      <strong>Supporting Citizens:</strong>{" "}
                      {complaint.supportingReportsCount}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => window.print()}
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Download PDF Report
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Citizen Verification Controls */}
            {complaint.status === "Awaiting Verification" && (
              <Card className="border-purple-200 bg-purple-50/40">
                <CardHeader>
                  <CardTitle className="text-purple-950">
                    Has the reported issue been satisfactorily resolved?
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-3">
                  <Button
                    variant="success"
                    onClick={() => setConfirmOpen(true)}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Yes, Confirm Resolution
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => setReopenOpen(true)}
                  >
                    <RotateCcw className="h-4 w-4" />
                    No, Reopen Complaint
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Before & After Comparison */}
            {complaint.repairEvidence &&
              complaint.repairEvidence.map((ev) => (
                <BeforeAfterComparison key={ev.id} evidence={ev} />
              ))}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <PriorityBreakdown breakdown={complaint.priorityBreakdown} />
              <Card>
                <CardHeader>
                  <CardTitle>Location & Evidence</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-xs text-[#182230]">
                    {complaint.description}
                  </p>
                  <CivicMap complaints={[complaint]} height="240px" />
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Case Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <ComplaintTimeline events={complaint.timeline} />
              </CardContent>
            </Card>
          </div>
        )}

        <ConfirmDialog
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          onConfirm={() => verifyMutation.mutate()}
          title="Confirm Infrastructure Resolution"
          description="By confirming, this case will be marked as Citizen-Verified Resolved."
          confirmLabel="Confirm Resolution"
          variant="success"
          isLoading={verifyMutation.isPending}
        />

        <ConfirmDialog
          open={reopenOpen}
          onClose={() => setReopenOpen(false)}
          onConfirm={() => {
            if (!reopenReason.trim()) {
              toast.error("Please provide a reason for reopening.");
              return;
            }
            reopenMutation.mutate();
          }}
          title="Reopen Complaint"
          description="Previous repair evidence will be preserved. Please explain why the issue is not resolved."
          confirmLabel="Reopen Case"
          variant="destructive"
          isLoading={reopenMutation.isPending}
        >
          <div className="space-y-3">
            <select
              value={rejectionCategory}
              onChange={(e) => setRejectionCategory(e.target.value)}
              className="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-sm"
            >
              <option value="Problem not resolved">Problem not resolved</option>
              <option value="Wrong location">Wrong location</option>
              <option value="Incomplete repair">Incomplete repair</option>
              <option value="Incorrect repair photograph">
                Incorrect repair photograph
              </option>
              <option value="Poor repair quality">Poor repair quality</option>
              <option value="Problem occurred again">
                Problem occurred again
              </option>
              <option value="Other reason">Other reason</option>
            </select>
            <Textarea
              placeholder="Provide additional details..."
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
            />
          </div>
        </ConfirmDialog>
      </DashboardShell>
    </ProtectedRoute>
  );
}

export default function CitizenCaseDetailPage() {
  return (
    <Suspense fallback={<div className="p-6"><LoadingSkeleton rows={4} /></div>}>
      <CitizenCaseDetailContent />
    </Suspense>
  );
}
