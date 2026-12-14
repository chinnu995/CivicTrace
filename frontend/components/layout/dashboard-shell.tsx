"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Building2,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  CopyCheck,
  FileText,
  Flame,
  History,
  LayoutDashboard,
  LogOut,
  Map,
  MapPin,
  Menu,
  PlusCircle,
  RotateCcw,
  Settings,
  ShieldCheck,
  User,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { CivicLogo } from "@/components/shared/civic-logo";
import { useAuth } from "@/lib/auth/auth-context";
import { UserRole } from "@/types/civic";
import { cn, formatRelativeTime } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { civicApi } from "@/lib/api/client";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  citizen: [
    { label: "Overview", href: "/citizen", icon: LayoutDashboard },
    { label: "Report an Issue", href: "/citizen/report", icon: PlusCircle },
    { label: "My Reports", href: "/citizen/reports", icon: FileText },
    { label: "Location Tracker", href: "/citizen/location-tracker", icon: MapPin },
    { label: "Nearby Issues", href: "/citizen/nearby", icon: MapPin },
    { label: "Civic Map", href: "/public-dashboard", icon: Map },
    { label: "Verify Repairs", href: "/citizen/verify", icon: CheckCircle2 },
    { label: "Notifications", href: "/citizen/notifications", icon: Bell },
    { label: "Profile", href: "/citizen/profile", icon: User },
  ],
  admin: [
    { label: "Overview", href: "/admin", icon: LayoutDashboard },
    { label: "All Civic Cases", href: "/admin/cases", icon: FileText },
    { label: "Duplicate Intelligence", href: "/admin/duplicates", icon: CopyCheck },
    { label: "Priority Queue", href: "/admin/priority", icon: AlertTriangle },
    { label: "Departments", href: "/admin/departments", icon: Building2 },
    { label: "Hotspot Intelligence", href: "/admin/hotspots", icon: Flame },
    { label: "Repair Verification", href: "/admin/verification", icon: ClipboardCheck },
    { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    { label: "Audit Trail", href: "/admin/audit", icon: History },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ],
  worker: [
    { label: "Overview", href: "/worker", icon: LayoutDashboard },
    { label: "My Assignments", href: "/worker/assignments", icon: Wrench },
    { label: "In Progress", href: "/worker/in-progress", icon: Activity },
    { label: "Upload Repair Evidence", href: "/worker/upload", icon: Camera },
    { label: "Reopened Cases", href: "/worker/reopened", icon: RotateCcw },
    { label: "Completed Work", href: "/worker/completed", icon: ShieldCheck },
    { label: "Notifications", href: "/worker/notifications", icon: Bell },
    { label: "Profile", href: "/worker/profile", icon: User },
  ],
};

interface DashboardShellProps {
  role: UserRole;
  title: string;
  breadcrumbs?: { label: string; href?: string }[];
  children: React.ReactNode;
}

export function DashboardShell({
  role,
  title,
  breadcrumbs,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, isDemoMode } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => civicApi.getNotifications(),
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => civicApi.markNotificationRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const navItems = ROLE_NAV[role];

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7FA] text-[#182230]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col border-r border-[#E2E8F0] bg-white transition-all duration-200 shrink-0",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-[#E2E8F0]">
          <Link href="/" className="flex items-center overflow-hidden">
            <CivicLogo showText={!collapsed} size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-md text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#102A43]"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Sidebar Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== `/${role}` && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-[#173B57] text-white"
                    : "text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#102A43]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#E2E8F0] p-3">
          {!collapsed && user && (
            <div className="mb-2 rounded-md bg-[#F5F7FA] p-2.5">
              <p className="text-xs font-semibold text-[#102A43] truncate">
                {user.name}
              </p>
              <p className="text-[11px] text-[#64748B] capitalize truncate">
                {user.role} {user.departmentName ? `· ${user.departmentName}` : ""}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-[#DC2626] hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white border-r border-[#E2E8F0]">
            <div className="h-16 flex items-center justify-between px-4 border-b border-[#E2E8F0]">
              <CivicLogo size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-md text-[#64748B] hover:bg-[#F1F5F9]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium",
                      isActive
                        ? "bg-[#173B57] text-white"
                        : "text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#102A43]"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-[#E2E8F0] p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-[#DC2626] hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 h-16 border-b border-[#E2E8F0] bg-white px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-md text-[#64748B] hover:bg-[#F1F5F9]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              {breadcrumbs && breadcrumbs.length > 0 && (
                <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#64748B]">
                  {breadcrumbs.map((b, i) => (
                    <React.Fragment key={i}>
                      {i > 0 && <span>/</span>}
                      {b.href ? (
                        <Link href={b.href} className="hover:text-[#173B57]">
                          {b.label}
                        </Link>
                      ) : (
                        <span>{b.label}</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}
              <h1 className="text-base sm:text-lg font-semibold text-[#102A43] truncate">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {isDemoMode && (
              <span className="hidden sm:inline-flex items-center rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                Demo Mode
              </span>
            )}

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 rounded-md text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#102A43] cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#DC2626] text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-lg border border-[#E2E8F0] bg-white shadow-lg z-40">
                  <div className="flex items-center justify-between border-b border-[#F1F5F9] px-4 py-2.5">
                    <span className="text-xs font-semibold text-[#102A43]">
                      Notifications ({unreadCount} unread)
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[#64748B] hover:text-[#102A43]"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#F1F5F9]">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-[#64748B] text-center">
                        No notifications
                      </p>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <div
                          key={n.id}
                          onClick={() => {
                            if (!n.isRead) markReadMutation.mutate(n.id);
                            setNotifOpen(false);
                            if (n.caseId) {
                              router.push(`/${role}/cases/${n.caseId}`);
                            }
                          }}
                          className={cn(
                            "p-3 text-xs cursor-pointer hover:bg-[#F5F7FA]",
                            !n.isRead && "bg-blue-50/40"
                          )}
                        >
                          <p className="font-semibold text-[#102A43]">{n.title}</p>
                          <p className="mt-0.5 text-[#64748B] line-clamp-2">
                            {n.message}
                          </p>
                          <p className="mt-1 text-[10px] text-[#94A3B8]">
                            {formatRelativeTime(n.createdAt)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="h-8 w-8 rounded-full bg-[#173B57] text-white flex items-center justify-center text-xs font-semibold">
              {user?.name?.charAt(0) || role.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
