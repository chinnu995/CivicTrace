import React from "react";
import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  tone?: "default" | "teal" | "warning" | "danger" | "success" | "info";
  className?: string;
}

const TONE_CLASSES = {
  default: "bg-[#F1F5F9] text-[#173B57]",
  teal: "bg-teal-50 text-[#0D9488]",
  warning: "bg-amber-50 text-[#D97706]",
  danger: "bg-red-50 text-[#DC2626]",
  success: "bg-green-50 text-[#16A34A]",
  info: "bg-blue-50 text-[#2563EB]",
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = "default",
  className,
}: StatCardProps) {
  return (
    <Card className={cn("transition-colors hover:border-[#CBD5E1]", className)}>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-[#64748B] truncate">
              {title}
            </p>
            <p className="text-2xl font-semibold tracking-tight text-[#102A43]">
              {value}
            </p>
            {subtitle && (
              <p className="text-xs text-[#64748B] truncate">{subtitle}</p>
            )}
          </div>
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-md",
              TONE_CLASSES[tone]
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
