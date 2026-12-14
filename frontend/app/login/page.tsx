"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { CivicLogo } from "@/components/shared/civic-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth/auth-context";
import { UserRole } from "@/types/civic";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login, isDemoMode } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsSubmitting(true);
    try {
      const profile = await login(data.email, data.password);
      toast.success(`Welcome back, ${profile.name}`);
      router.push(`/${profile.role}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async (role: UserRole) => {
    setIsSubmitting(true);
    try {
      const profile = await login(`${role}@civictrace.demo`, "demo1234", role);
      toast.success(`Signed in as ${profile.name} (${role})`);
      router.push(`/${profile.role}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Demo sign-in failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left Branding Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-[#102A43] p-10 text-white">
        <Link href="/">
          <CivicLogo variant="light" size="lg" />
        </Link>
        <div className="space-y-4 max-w-md">
          <div className="inline-flex items-center gap-2 rounded-md bg-white/10 px-3 py-1 text-xs font-medium text-teal-300">
            <ShieldCheck className="h-4 w-4" />
            <span>Verified Civic Accountability</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            One Problem. One Case. Verified Resolution.
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Access your role-specific workspace to report infrastructure issues,
            coordinate municipal repairs, or verify completed work.
          </p>
        </div>
        <p className="text-xs text-slate-400">
          CivicTrace AI Prototype · Team Syntax Terror
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="lg:hidden">
            <Link href="/">
              <CivicLogo size="md" />
            </Link>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#102A43]">Sign in</h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Enter your credentials to access your CivicTrace AI portal.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-[#102A43]"
              >
                Email Address
              </label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-[#DC2626]">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-[#102A43]"
                >
                  Password
                </label>
                <span className="text-xs text-[#0D9488]">
                  Provisioned accounts managed by Municipal IT
                </span>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-2 text-[#64748B] hover:text-[#102A43]"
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

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          {isDemoMode && (
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4 space-y-2.5">
              <p className="text-xs font-semibold text-amber-900">
                Demo Mode — Quick Portal Access
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleDemoLogin("citizen")}
                  disabled={isSubmitting}
                >
                  Citizen
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleDemoLogin("admin")}
                  disabled={isSubmitting}
                >
                  Gov Admin
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleDemoLogin("worker")}
                  disabled={isSubmitting}
                >
                  Field Worker
                </Button>
              </div>
            </div>
          )}

          <p className="text-center text-xs text-[#64748B]">
            New citizen?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#0D9488] hover:underline"
            >
              Create a Citizen Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
