"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { CivicLogo } from "@/components/shared/civic-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth/auth-context";

const registerSchema = z
  .object({
    name: z.string().min(2, "Full name is required"),
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((v) => v === true, {
      message: "You must accept the terms of service",
    }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { registerCitizen } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingUser, setPendingUser] = useState<RegisterFormValues | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [otpSending, setOtpSending] = useState(false);

  const API_BASE =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

  const sendVerificationCode = async (email: string) => {
    setOtpSending(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/send-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, purpose: "verification" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send code");
      toast.success(`Verification code sent to ${email}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send code");
    } finally {
      setOtpSending(false);
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { acceptTerms: false },
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setPendingUser(data);
    await sendVerificationCode(data.email);
  };

  const handleVerifyAndRegister = async () => {
    if (!pendingUser || !otpCode.trim()) {
      toast.error("Enter the 6-digit verification code.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/verify-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pendingUser.email, code: otpCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid verification code");

      await registerCitizen(
        pendingUser.name,
        pendingUser.email,
        pendingUser.password
      );
      toast.success("Email verified & Citizen account created!");
      router.push("/citizen");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="space-y-2">
          <Link href="/">
            <CivicLogo size="md" />
          </Link>
          <h1 className="text-xl font-bold text-[#102A43]">
            Citizen Registration
          </h1>
          <p className="text-xs text-[#64748B]">
            Public registration creates citizen accounts only. Government and
            field worker accounts are provisioned by municipal administrators.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="name" className="text-xs font-semibold text-[#102A43]">
              Full Name
            </label>
            <Input id="name" placeholder="Aarav Sharma" {...register("name")} />
            {errors.name && (
              <p className="text-xs text-[#DC2626]">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="email" className="text-xs font-semibold text-[#102A43]">
              Email Address
            </label>
            <Input
              id="email"
              type="email"
              placeholder="aarav@example.com"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-[#DC2626]">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="password" className="text-xs font-semibold text-[#102A43]">
              Password
            </label>
            <Input
              id="password"
              type="password"
              placeholder="Minimum 8 characters"
              {...register("password")}
            />
            {errors.password && (
              <p className="text-xs text-[#DC2626]">{errors.password.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="confirmPassword"
              className="text-xs font-semibold text-[#102A43]"
            >
              Confirm Password
            </label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="Re-enter password"
              {...register("confirmPassword")}
            />
            {errors.confirmPassword && (
              <p className="text-xs text-[#DC2626]">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <label className="flex items-start gap-2 text-xs text-[#64748B]">
            <input
              type="checkbox"
              className="mt-0.5 rounded border-[#E2E8F0]"
              {...register("acceptTerms")}
            />
            <span>
              I agree to submit accurate civic reports and follow the CivicTrace
              AI community guidelines.
            </span>
          </label>
          {errors.acceptTerms && (
            <p className="text-xs text-[#DC2626]">{errors.acceptTerms.message}</p>
          )}

          {pendingUser ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] p-4 space-y-3">
                <p className="text-xs font-semibold text-[#102A43]">
                  Enter the 6-digit verification code sent to{" "}
                  <span className="text-[#0D9488]">{pendingUser.email}</span>
                </p>
                <Input
                  placeholder="Enter 6-digit code"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                />
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    disabled={otpSending}
                    onClick={() => sendVerificationCode(pendingUser.email)}
                    className="text-xs font-semibold text-[#0D9488] hover:underline cursor-pointer"
                  >
                    {otpSending ? "Sending..." : "Resend Code"}
                  </button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={isSubmitting}
                    onClick={handleVerifyAndRegister}
                  >
                    {isSubmitting ? "Verifying..." : "Verify & Create Account"}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <Button type="submit" className="w-full" disabled={otpSending}>
              {otpSending ? "Sending Verification Code..." : "Create Citizen Account"}
            </Button>
          )}
        </form>

        <p className="text-center text-xs text-[#64748B]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#0D9488] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
