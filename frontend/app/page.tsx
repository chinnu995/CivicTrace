"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowRight,
  Brain,
  Building2,
  Camera,
  CheckCircle2,
  CopyCheck,
  FileCheck2,
  Flame,
  History,
  MapPin,
  ShieldCheck,
  Sliders,
  Wrench,
} from "lucide-react";
import { CivicLogo } from "@/components/shared/civic-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CivicMap } from "@/components/maps/civic-map";
import { civicApi } from "@/lib/api/client";

const WORKFLOW_STEPS = [
  { title: "Report", desc: "Capture photo & GPS location", icon: Camera },
  { title: "Detect", desc: "AI identifies issue & severity", icon: Brain },
  { title: "Prioritise", desc: "Explainable 100-pt risk score", icon: Sliders },
  { title: "Assign", desc: "Smart department routing", icon: Building2 },
  { title: "Repair", desc: "Field crew uploads evidence", icon: Wrench },
  { title: "Verify", desc: "Citizen confirms resolution", icon: CheckCircle2 },
];

const USPS = [
  {
    title: "AI-Powered Issue Detection",
    desc: "Automated visual classification of potholes, drainage, lighting, and waste with confidence & uncertainty reporting.",
    icon: Brain,
  },
  {
    title: "Intelligent Duplicate Detection",
    desc: "Groups nearby similar reports into one canonical case while preserving every citizen's original evidence.",
    icon: CopyCheck,
  },
  {
    title: "Explainable Priority Scoring",
    desc: "Transparent 40/30/20/10 weighting across damage severity, safety risk, repeat reports, and wait time.",
    icon: Sliders,
  },
  {
    title: "Hotspot Intelligence",
    desc: "Geospatial clustering to identify recurring infrastructure failures and schedule preventive inspections.",
    icon: Flame,
  },
  {
    title: "Citizen-Verified Closure",
    desc: "Cases only close after the reporting citizen confirms the repair—or reopens it with a reason.",
    icon: ShieldCheck,
  },
  {
    title: "Before-and-After AI Verification",
    desc: "Side-by-side and slider comparison of repair evidence with scene-consistency checks.",
    icon: FileCheck2,
  },
  {
    title: "Intelligent Department Routing",
    desc: "Routes cases to the right municipal division and tracks SLA deadlines and worker load.",
    icon: Building2,
  },
  {
    title: "Digital Audit Trail",
    desc: "Immutable chronological log of every status transition, override, and verification action.",
    icon: History,
  },
];

export default function LandingPage() {
  const { data: stats } = useQuery({
    queryKey: ["public-stats"],
    queryFn: () => civicApi.getPublicStats(),
  });

  const { data: publicComplaints = [] } = useQuery({
    queryKey: ["public-complaints"],
    queryFn: () => civicApi.getPublicComplaints(),
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#182230]">
      {/* Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <CivicLogo size="md" />
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#64748B]">
            <a href="#how-it-works" className="hover:text-[#102A43]">
              How It Works
            </a>
            <Link href="/public-dashboard" className="hover:text-[#102A43]">
              Civic Map
            </Link>
            <a href="#features" className="hover:text-[#102A43]">
              Features
            </a>
            <a href="#statistics" className="hover:text-[#102A43]">
              Public Statistics
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link href="/login">
              <Button variant="outline" size="sm">
                Login
              </Button>
            </Link>
            <Link href="/citizen/report">
              <Button variant="secondary" size="sm">
                Report an Issue
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-20">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-[#F5F7FA] px-3 py-1 text-xs font-medium text-[#173B57]">
              <Activity className="h-3.5 w-3.5 text-[#0D9488]" />
              <span>One Problem. One Case. Verified Resolution.</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-[#102A43] sm:text-4xl lg:text-5xl">
              Smarter Infrastructure. Stronger Communities.
            </h1>
            <p className="max-w-xl text-base text-[#64748B] leading-relaxed">
              Report civic issues, identify critical infrastructure problems, track
              repair progress, and verify real resolutions through one intelligent
              platform.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/citizen/report">
                <Button size="lg" variant="default">
                  Report an Issue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/public-dashboard">
                <Button size="lg" variant="outline">
                  <MapPin className="h-4 w-4 text-[#0D9488]" />
                  Explore Civic Map
                </Button>
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] p-3 shadow-xs">
            <div className="mb-2 flex items-center justify-between px-1 text-xs text-[#64748B]">
              <span className="font-semibold text-[#102A43]">
                Live Civic Infrastructure Map Preview
              </span>
              <span>OpenStreetMap · Real-Time Markers</span>
            </div>
            <CivicMap complaints={publicComplaints} height="340px" />
          </div>
        </div>
      </section>

      {/* Public Statistics */}
      <section id="statistics" className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                Civic Cases Reported
              </p>
              <p className="mt-2 text-3xl font-bold text-[#102A43]">
                {stats ? stats.totalReported.toLocaleString() : "0"}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                Cases Resolved
              </p>
              <p className="mt-2 text-3xl font-bold text-[#16A34A]">
                {stats ? stats.casesResolved.toLocaleString() : "0"}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                Active Infrastructure Issues
              </p>
              <p className="mt-2 text-3xl font-bold text-[#D97706]">
                {stats ? stats.activeIssues.toLocaleString() : "0"}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                Citizen-Verified Resolutions
              </p>
              <p className="mt-2 text-3xl font-bold text-[#0D9488]">
                {stats ? stats.citizenVerifiedResolutions.toLocaleString() : "0"}
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-[#E2E8F0] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 max-w-2xl">
            <h2 className="text-2xl font-bold text-[#102A43]">How It Works</h2>
            <p className="mt-1 text-sm text-[#64748B]">
              A transparent six-stage lifecycle from citizen report to verified
              closure.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {WORKFLOW_STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#173B57] text-white">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-semibold text-[#94A3B8]">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#102A43]">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#64748B]">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Core Intelligence Features */}
      <section id="features" className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-2xl font-bold text-[#102A43]">
            Core Intelligence Capabilities
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Built for municipal accountability, explainable AI, and citizen trust.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {USPS.map((u) => {
            const Icon = u.icon;
            return (
              <Card key={u.title}>
                <CardContent className="p-5 space-y-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-teal-50 text-[#0D9488]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-[#102A43]">
                    {u.title}
                  </h3>
                  <p className="text-xs text-[#64748B] leading-relaxed">
                    {u.desc}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-[#E2E8F0] bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <CivicLogo size="sm" />
            <p className="text-xs text-[#64748B]">
              Prototype by Team Syntax Terror · Predictive Civic Intelligence
              Platform. Not an official government portal.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-[#64748B]">
            <Link href="/public-dashboard" className="hover:text-[#102A43]">
              Public Dashboard
            </Link>
            <Link href="/login" className="hover:text-[#102A43]">
              Portal Login
            </Link>
            <span>Accessibility: WCAG AA</span>
            <span>Privacy-First Sanitised Data</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
