"use client";

import React from "react";
import { User } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/lib/auth/auth-context";
import { formatDate } from "@/lib/utils";

export default function WorkerProfilePage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["worker"]}>
      <DashboardShell
        role="worker"
        title="Worker Profile"
        breadcrumbs={[
          { label: "Field Worker", href: "/worker" },
          { label: "Profile" },
        ]}
      >
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-4 w-4 text-[#0D9488]" />
              Field Worker Account Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-[#64748B]">Full Name</p>
              <p className="font-semibold text-[#102A43]">{user?.name}</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Email Address</p>
              <p className="font-medium text-[#182230]">{user?.email}</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Department</p>
              <p className="font-medium text-[#102A43]">
                {user?.departmentName || "Field Operations"}
              </p>
            </div>
            {user?.joinedAt && (
              <div>
                <p className="text-xs text-[#64748B]">Active Since</p>
                <p className="text-[#182230]">{formatDate(user.joinedAt)}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </DashboardShell>
    </ProtectedRoute>
  );
}
