"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Camera, CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { civicApi } from "@/lib/api/client";

export default function WorkerUploadEvidencePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: complaints = [] } = useQuery({
    queryKey: ["complaints"],
    queryFn: () => civicApi.getComplaints(),
  });

  const activeCases = complaints.filter(
    (c) => c.status === "In Progress" || c.status === "Assigned"
  );

  const [selectedId, setSelectedId] = useState(activeCases[0]?.id || "cmp-102");
  const [afterImage, setAfterImage] = useState("");
  const [workNotes, setWorkNotes] = useState("");

  const uploadMutation = useMutation({
    mutationFn: () =>
      civicApi.submitRepairEvidence(selectedId, {
        afterImageUrl: afterImage,
        workNotes,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["complaints"] });
      toast.success("Repair evidence uploaded! Awaiting citizen verification.");
      router.push("/worker");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    },
  });

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAfterImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <ProtectedRoute allowedRoles={["worker"]}>
      <DashboardShell
        role="worker"
        title="Upload Repair Evidence"
        breadcrumbs={[
          { label: "Field Worker", href: "/worker" },
          { label: "Upload Repair Evidence" },
        ]}
      >
        <Card className="mx-auto max-w-2xl">
          <CardHeader>
            <CardTitle>Submit After-Repair Photograph & Notes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#102A43]">
                Select Assignment
              </label>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="h-10 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-sm"
              >
                {activeCases.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.caseNumber} — {c.title}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#CBD5E1] bg-[#F5F7FA] p-6 text-center cursor-pointer">
              <Camera className="h-8 w-8 text-[#0D9488] mb-2" />
              <span className="text-sm font-semibold text-[#102A43]">
                Capture or Upload After-Repair Photo
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                onChange={handleFile}
                className="hidden"
              />
            </label>

            {afterImage && (
              <img
                src={afterImage}
                alt="After repair preview"
                className="max-h-56 w-full rounded-lg object-cover border border-[#E2E8F0]"
              />
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#102A43]">
                Work Completion Notes
              </label>
              <Textarea
                placeholder="Describe materials used, compaction/testing performed..."
                value={workNotes}
                onChange={(e) => setWorkNotes(e.target.value)}
              />
            </div>

            <Button
              size="lg"
              variant="secondary"
              className="w-full"
              disabled={!afterImage || !workNotes.trim() || uploadMutation.isPending}
              onClick={() => uploadMutation.mutate()}
            >
              <CheckCircle2 className="h-4 w-4" />
              {uploadMutation.isPending
                ? "Submitting Evidence..."
                : "Submit Repair Evidence"}
            </Button>
          </CardContent>
        </Card>
      </DashboardShell>
    </ProtectedRoute>
  );
}
