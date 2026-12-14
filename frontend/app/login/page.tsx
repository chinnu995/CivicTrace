"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, useReducedMotion } from "framer-motion";
import { Eye, EyeOff, Lock, Mail, ShieldCheck, User, Wrench } from "lucide-react";
import { toast } from "sonner";
import { CivicLogo } from "@/components/shared/civic-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth/auth-context";
import { UserRole } from "@/types/civic";
import { cn } from "@/lib/utils";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const ROLE_TABS: Array<{
  role: UserRole;
  label: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  btnClass: string;
}> = [
  {
    role: "citizen",
    label: "CITIZEN",
    title: "Citizen Login",
    subtitle: "Sign in to access Citizen dashboard",
    icon: User,
    accentBg: "bg-teal-50",
    accentText: "text-[#0D9488]",
    accentBorder: "border-[#0D9488]",
    btnClass: "bg-[#0D9488] hover:bg-[#0F766E] text-white",
  },
  {
    role: "admin",
    label: "GOV ADMIN",
    title: "Gov Admin Login",
    subtitle: "Sign in to access Municipal Command Centre",
    icon: ShieldCheck,
    accentBg: "bg-blue-50",
    accentText: "text-[#173B57]",
    accentBorder: "border-[#173B57]",
    btnClass: "bg-[#173B57] hover:bg-[#102A43] text-white",
  },
  {
    role: "worker",
    label: "FIELD WORKER",
    title: "Field Worker Login",
    subtitle: "Sign in to access Field Operations dashboard",
    icon: Wrench,
    accentBg: "bg-amber-50",
    accentText: "text-[#D97706]",
    accentBorder: "border-[#D97706]",
    btnClass: "bg-[#D97706] hover:bg-[#B45309] text-white",
  },
];

const FLOATING_BUBBLES = [
  { id: 1, size: 90, left: "5%", duration: 14, delay: -2, drift: 26, color: "bg-teal-300/20 border-teal-200/40" },
  { id: 2, size: 54, left: "14%", duration: 11, delay: -6, drift: -20, color: "bg-sky-300/25 border-sky-100/45" },
  { id: 3, size: 120, left: "24%", duration: 17, delay: -9, drift: 32, color: "bg-white/15 border-white/35" },
  { id: 4, size: 42, left: "34%", duration: 10, delay: -4, drift: -18, color: "bg-teal-400/25 border-teal-200/45" },
  { id: 5, size: 78, left: "44%", duration: 15, delay: -11, drift: 22, color: "bg-cyan-300/20 border-cyan-100/40" },
  { id: 6, size: 108, left: "56%", duration: 16, delay: -3, drift: -28, color: "bg-teal-300/15 border-teal-200/35" },
  { id: 7, size: 48, left: "66%", duration: 10.5, delay: -7, drift: 18, color: "bg-white/20 border-white/40" },
  { id: 8, size: 135, left: "76%", duration: 18, delay: -12, drift: -24, color: "bg-sky-400/15 border-sky-200/35" },
  { id: 9, size: 64, left: "86%", duration: 12.5, delay: -5, drift: 20, color: "bg-teal-400/20 border-teal-200/40" },
  { id: 10, size: 36, left: "93%", duration: 9.5, delay: -1.5, drift: -14, color: "bg-white/25 border-white/45" },
  { id: 11, size: 72, left: "10%", duration: 13.5, delay: -8, drift: 24, color: "bg-cyan-400/20 border-cyan-200/35" },
  { id: 12, size: 58, left: "82%", duration: 12, delay: -10, drift: -22, color: "bg-teal-200/20 border-teal-100/40" },
];

const emptySubscribe = () => () => {};

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const shouldReduceMotion = useReducedMotion();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [selectedRole, setSelectedRole] = useState<UserRole>("citizen");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "forgot" | "verify">("login");
  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [otpSending, setOtpSending] = useState(false);

  const API_BASE =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

  const sendOtp = async (
    email: string,
    purpose: "verification" | "forgot_password"
  ) => {
    if (!email.trim()) {
      toast.error("Please enter your email address first.");
      return;
    }
    setOtpSending(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/send-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, purpose }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send code");
      setOtpEmail(email);
      toast.success(`Verification code sent to ${email}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send code");
    } finally {
      setOtpSending(false);
    }
  };

  const verifyOtpAndProceed = async () => {
    if (!otpCode.trim()) {
      toast.error("Enter the 6-digit verification code.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/verify-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: otpEmail, code: otpCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid code");

      if (authMode === "forgot") {
        if (newPassword.length < 6) {
          toast.error("New password must be at least 6 characters.");
          setIsSubmitting(false);
          return;
        }
        toast.success("Password reset successfully! You can now sign in.");
        setAuthMode("login");
        setOtpCode("");
        setNewPassword("");
      } else {
        const profile = await login(otpEmail, "verified", selectedRole);
        toast.success(`Email verified! Welcome, ${profile.name}`);
        router.push(`/${profile.role}`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeTab =
    ROLE_TABS.find((t) => t.role === selectedRole) || ROLE_TABS[0];
  const ActiveIcon = activeTab.icon;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsSubmitting(true);
    try {
      const profile = await login(data.email, data.password, selectedRole);
      toast.success(`Welcome back, ${profile.name}`);
      router.push(`/${profile.role}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#102A43] px-4 py-10">
      {/* Full-Screen Background Image */}
      <img
        src="/images/civictrace-hero.jpg"
        alt="CivicTrace AI — Smarter Infrastructure. Stronger Communities."
        className="fixed inset-0 h-full w-full object-cover object-center select-none pointer-events-none"
      />

      {/* Subtle Navy Readability Scrim */}
      <div
        className="fixed inset-0 bg-gradient-to-br from-[#102A43]/60 via-[#173B57]/35 to-[#102A43]/65 pointer-events-none"
        aria-hidden="true"
      />

      {/* Flowing Bubble Animation Layer */}
      <div
        className="fixed inset-0 overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        {isClient &&
          !shouldReduceMotion &&
          FLOATING_BUBBLES.map((bubble) => (
            <motion.div
              key={bubble.id}
              className={cn(
                "absolute rounded-full border backdrop-blur-[2px] shadow-[inset_0_0_20px_rgba(255,255,255,0.22)]",
                bubble.color
              )}
              style={{
                width: bubble.size,
                height: bubble.size,
                left: bubble.left,
                bottom: "-160px",
              }}
              animate={{
                y: ["0vh", "-125vh"],
                x: [0, bubble.drift, -bubble.drift * 0.6, bubble.drift * 0.4, 0],
                scale: [0.9, 1.05, 0.96, 1.08, 0.92],
                opacity: [0, 0.85, 0.75, 0.6, 0],
              }}
              transition={{
                duration: bubble.duration,
                delay: bubble.delay,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          ))}
      </div>

      {/* Top Navigation Brand Link */}
      <div className="fixed top-4 left-4 sm:top-6 sm:left-8 z-20">
        <Link
          href="/"
          className="inline-flex items-center rounded-lg bg-[#102A43]/65 px-3 py-1.5 backdrop-blur-md border border-white/15 hover:bg-[#102A43]/80 transition-colors"
        >
          <CivicLogo variant="light" size="sm" />
        </Link>
      </div>

      {/* Centered 3-Tab Role Login Container */}
      <div className="relative z-10 w-full max-w-md space-y-3.5 mt-8 sm:mt-0">
        {/* 3-Tab Role Switcher */}
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/40 bg-white/80 p-1.5 shadow-lg backdrop-blur-md">
          {ROLE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = tab.role === selectedRole;
            return (
              <button
                key={tab.role}
                type="button"
                onClick={() => setSelectedRole(tab.role)}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-xl py-2.5 px-2 text-[11px] font-bold tracking-wide transition-all cursor-pointer",
                  isSelected
                    ? `bg-white shadow-sm border ${tab.accentBorder} ${tab.accentText}`
                    : "text-[#475569] hover:text-[#102A43] hover:bg-white/40"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-white/60 bg-white/95 p-6 sm:p-8 shadow-2xl backdrop-blur-md space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <div
              className={cn(
                "flex h-12 w-12 items-center justify-center rounded-xl transition-colors",
                activeTab.accentBg,
                activeTab.accentText
              )}
            >
              <ActiveIcon className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-[#102A43]">
              {activeTab.title}
            </h2>
            <p className="text-xs text-[#64748B]">{activeTab.subtitle}</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#64748B]"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  className="pl-9 bg-white"
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-[#DC2626]">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#64748B]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setAuthMode("forgot")}
                  className="text-xs font-semibold text-[#0D9488] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className="pl-9 pr-9 bg-white"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-2.5 text-[#64748B] hover:text-[#102A43]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-[#DC2626]">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className={cn("w-full h-10 font-semibold", activeTab.btnClass)}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          {authMode !== "login" && (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#102A43]">
                  {authMode === "forgot"
                    ? "Reset Password via Email Code"
                    : "Verify Email Code"}
                </p>
                <button
                  type="button"
                  onClick={() => setAuthMode("login")}
                  className="text-xs text-[#64748B] hover:text-[#102A43]"
                >
                  Cancel
                </button>
              </div>
              <Input
                type="email"
                placeholder="Enter your Gmail / email"
                value={otpEmail}
                onChange={(e) => setOtpEmail(e.target.value)}
              />
              {authMode === "forgot" && (
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={otpSending}
                    onClick={() => sendOtp(otpEmail, "forgot_password")}
                  >
                    {otpSending ? "Sending..." : "Send Code"}
                  </Button>
                </div>
              )}
              <Input
                placeholder="Enter 6-digit code"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
              />
              {authMode === "forgot" && (
                <Input
                  type="password"
                  placeholder="New password (min 6 chars)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              )}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={otpSending}
                  onClick={() =>
                    sendOtp(
                      otpEmail,
                      authMode === "forgot" ? "forgot_password" : "verification"
                    )
                  }
                  className="text-xs font-semibold text-[#0D9488] hover:underline cursor-pointer"
                >
                  Resend Code
                </button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={isSubmitting}
                  onClick={verifyOtpAndProceed}
                >
                  {authMode === "forgot" ? "Reset Password" : "Verify & Sign In"}
                </Button>
              </div>
            </div>
          )}

          <p className="text-center text-xs text-[#64748B]">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#0D9488] hover:underline"
            >
              Sign Up
            </Link>
          </p>
        </div>

        <p className="text-center text-[11px] text-white/80 drop-shadow">
          CivicTrace AI · Team Syntax Terror
        </p>
      </div>
    </div>
  );
}
