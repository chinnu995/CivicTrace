import React from "react";
import { TimelineEvent } from "@/types/civic";
import { formatDateTime } from "@/lib/utils";
import {
  CheckCircle2,
  Clock,
  Cpu,
  FilePlus2,
  ShieldCheck,
  UserCheck,
  Wrench,
} from "lucide-react";

const EVENT_ICONS: Record<string, React.ElementType> = {
  complaint_submitted: FilePlus2,
  ai_analysis_completed: Cpu,
  reviewer_approved: ShieldCheck,
  work_started: Wrench,
  repair_uploaded: Clock,
  citizen_verified: CheckCircle2,
};

export function ComplaintTimeline({ events }: { events: TimelineEvent[] }) {
  return (
    <div className="space-y-4">
      {events.map((ev, idx) => {
        const Icon = EVENT_ICONS[ev.eventType] || UserCheck;
        const isLast = idx === events.length - 1;
        return (
          <div key={ev.id} className="relative flex gap-3.5">
            {!isLast && (
              <div
                className="absolute left-4 top-8 bottom-[-16px] w-px bg-[#E2E8F0]"
                aria-hidden="true"
              />
            )}
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#173B57]">
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[#102A43]">{ev.title}</p>
                <span className="text-xs text-[#64748B]">
                  {formatDateTime(ev.timestamp)}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#64748B]">{ev.description}</p>
              <p className="mt-1 text-[11px] font-medium text-[#94A3B8]">
                Actor: {ev.actorName} ({ev.actorRole})
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
