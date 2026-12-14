import { ComplaintStatus, IssueCategory, PriorityLevel } from "@/types/civic";

export const ISSUE_CATEGORIES: IssueCategory[] = [
  "Pothole",
  "Road crack",
  "Damaged road",
  "Garbage accumulation",
  "Broken streetlight",
  "Damaged drainage",
  "Water leakage",
  "Public infrastructure damage",
  "Other",
];

export const PRIORITY_CONFIG: Record<
  PriorityLevel,
  { label: string; bg: string; text: string; border: string; dot: string }
> = {
  Critical: {
    label: "Critical",
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-200",
    dot: "bg-red-600",
  },
  High: {
    label: "High",
    bg: "bg-orange-50",
    text: "text-orange-700",
    border: "border-orange-200",
    dot: "bg-orange-500",
  },
  Medium: {
    label: "Medium",
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    dot: "bg-amber-500",
  },
  Low: {
    label: "Low",
    bg: "bg-slate-100",
    text: "text-slate-700",
    border: "border-slate-200",
    dot: "bg-slate-500",
  },
};

export const STATUS_CONFIG: Record<
  ComplaintStatus,
  { label: string; bg: string; text: string; border: string; dot: string }
> = {
  Submitted: {
    label: "Submitted",
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
    dot: "bg-blue-600",
  },
  "Under Review": {
    label: "Under Review",
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    dot: "bg-amber-500",
  },
  Approved: {
    label: "Approved",
    bg: "bg-teal-50",
    text: "text-teal-700",
    border: "border-teal-200",
    dot: "bg-teal-600",
  },
  Assigned: {
    label: "Assigned",
    bg: "bg-indigo-50",
    text: "text-indigo-700",
    border: "border-indigo-200",
    dot: "bg-indigo-600",
  },
  "In Progress": {
    label: "In Progress",
    bg: "bg-orange-50",
    text: "text-orange-700",
    border: "border-orange-200",
    dot: "bg-orange-500",
  },
  "Awaiting Verification": {
    label: "Awaiting Verification",
    bg: "bg-purple-50",
    text: "text-purple-700",
    border: "border-purple-200",
    dot: "bg-purple-600",
  },
  Resolved: {
    label: "Resolved",
    bg: "bg-green-50",
    text: "text-green-700",
    border: "border-green-200",
    dot: "bg-green-600",
  },
  Reopened: {
    label: "Reopened",
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-200",
    dot: "bg-red-600",
  },
  Rejected: {
    label: "Rejected",
    bg: "bg-slate-100",
    text: "text-slate-600",
    border: "border-slate-200",
    dot: "bg-slate-400",
  },
  Merged: {
    label: "Merged",
    bg: "bg-slate-100",
    text: "text-slate-700",
    border: "border-slate-300",
    dot: "bg-slate-500",
  },
};

export const TIMELINE_STAGES: ComplaintStatus[] = [
  "Submitted",
  "Under Review",
  "Approved",
  "Assigned",
  "In Progress",
  "Awaiting Verification",
  "Resolved",
];
