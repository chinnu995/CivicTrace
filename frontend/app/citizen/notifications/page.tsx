"use client";

import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, LoadingSkeleton } from "@/components/shared/states";
import { civicApi } from "@/lib/api/client";
import { cn, formatRelativeTime } from "@/lib/utils";

export default function CitizenNotificationsPage() {
  const queryClient = useQueryClient();
  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => civicApi.getNotifications(),
  });

  const markAllMutation = useMutation({
    mutationFn: () => civicApi.markAllNotificationsRead(),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const markOneMutation = useMutation({
    mutationFn: (id: string) => civicApi.markNotificationRead(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  return (
    <ProtectedRoute allowedRoles={["citizen"]}>
      <DashboardShell
        role="citizen"
        title="Notifications"
        breadcrumbs={[
          { label: "Citizen Portal", href: "/citizen" },
          { label: "Notifications" },
        ]}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#0D9488]" />
              Notification Centre
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAllMutation.mutate()}
              disabled={markAllMutation.isPending}
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark All Read
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <LoadingSkeleton rows={3} />
            ) : notifications.length === 0 ? (
              <EmptyState
                title="No notifications"
                description="You are all caught up."
              />
            ) : (
              <div className="divide-y divide-[#F1F5F9]">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      if (!n.isRead) markOneMutation.mutate(n.id);
                    }}
                    className={cn(
                      "p-4 cursor-pointer hover:bg-[#F5F7FA] transition-colors",
                      !n.isRead && "bg-blue-50/40"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#102A43]">
                        {n.title}
                      </p>
                      <span className="text-xs text-[#94A3B8]">
                        {formatRelativeTime(n.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </DashboardShell>
    </ProtectedRoute>
  );
}
