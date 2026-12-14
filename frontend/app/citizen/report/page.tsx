"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertTriangle,
  Brain,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CopyCheck,
  Loader2,
  MapPin,
  Upload,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { LocationPicker } from "@/components/maps/location-picker";
import { StatusBadge } from "@/components/shared/status-badge";
import { civicApi } from "@/lib/api/client";
import { ISSUE_CATEGORIES } from "@/lib/constants/civic";
import { AIAnalysisResult, Complaint, IssueCategory } from "@/types/civic";

const STEPS = [
  "Capture Evidence",
  "AI Issue Detection",
  "Issue Location",
  "Duplicate Check",
  "Complaint Details",
  "Review & Submit",
];

export default function ReportIssueWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);

  // Step 1: Image
  const [imagePreview, setImagePreview] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Step 2: AI Analysis
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [category, setCategory] = useState<IssueCategory>("Pothole");

  // Step 3: Location
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [address, setAddress] = useState("");
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [searchingAddress, setSearchingAddress] = useState(false);

  // Step 4: Duplicates
  const [duplicates, setDuplicates] = useState<Complaint[]>([]);
  const [dupLoading, setDupLoading] = useState(false);

  // Step 5: Details
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // Step 6: Submission
  const [submitting, setSubmitting] = useState(false);
  const [createdCase, setCreatedCase] = useState<Complaint | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Unsupported file format. Please upload JPG, PNG, or WebP.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File exceeds 10MB limit.");
      return;
    }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const runAIAnalysis = async () => {
    if (!selectedFile) return;
    setAiLoading(true);
    try {
      const res = await civicApi.analyzeIssueImage(selectedFile);
      setAiResult(res);
      setCategory(res.detectedCategory);
      setStep(1);
    } catch (err) {
      setAiResult({
        detectedCategory: "Other",
        confidence: 0,
        severityEstimate: "Moderate",
        safetyRiskEstimate: "Moderate",
        observations: [],
        limitations: ["AI service unavailable; please select category manually."],
        requiresHumanReview: true,
        analyzedAt: new Date().toISOString(),
        status: "failed",
        errorMessage: err instanceof Error ? err.message : "AI analysis failed",
      });
      setStep(1);
    } finally {
      setAiLoading(false);
    }
  };

  const handleUseCurrentLocation = () => {
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError("Geolocation is not supported by your browser. Please pin manually.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude.toFixed(6)));
        setLng(Number(pos.coords.longitude.toFixed(6)));
        if (!address) {
          setAddress("Current GPS Location");
        }
        toast.success("Location captured from GPS");
      },
      () => {
        setGpsError(
          "GPS permission denied or unavailable. Please click on the map to pin the exact issue location."
        );
      }
    );
  };

  const handleFindOnMap = async () => {
    if (!address.trim()) {
      toast.error("Enter a landmark or address first.");
      return;
    }
    setSearchingAddress(true);
    const lowerAddr = address.toLowerCase();
    const localLandmarks: Array<{
      keys: string[];
      lat: number;
      lng: number;
      label: string;
    }> = [
      {
        keys: ["ubdt"],
        lat: 14.4472,
        lng: 75.9189,
        label: "UBDT College of Engineering, Vidyanagar, Davanagere",
      },
      {
        keys: ["gm university", "gmit", "gm institute"],
        lat: 14.4712,
        lng: 75.8878,
        label: "GM University (GMIT), P.B. Road, Davanagere",
      },
      {
        keys: ["biet", "bapuji"],
        lat: 14.4452,
        lng: 75.9022,
        label: "BIET College, Shamanur Road, Davanagere",
      },
      {
        keys: ["bus stand", "ksrtc"],
        lat: 14.4663,
        lng: 75.9242,
        label: "Davanagere KSRTC Bus Stand, Davanagere",
      },
    ];

    const matchedLocal = localLandmarks.find((item) =>
      item.keys.some((k) => lowerAddr.includes(k))
    );
    if (matchedLocal) {
      setLat(matchedLocal.lat);
      setLng(matchedLocal.lng);
      setAddress(matchedLocal.label);
      toast.success(`Pinned ${matchedLocal.label}`);
      setSearchingAddress(false);
      return;
    }

    const query = address.toLowerCase().includes("davanagere")
      ? address
      : `${address}, Davanagere, Karnataka`;

    const geocodeKey =
      process.env.NEXT_PUBLIC_GOOGLE_GEOCODING_API_KEY ||
      process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
          query
        )}&key=${geocodeKey}`
      );
      const data = await res.json();
      if (data.status === "OK" && data.results?.[0]) {
        const loc = data.results[0].geometry.location;
        setLat(Number(loc.lat.toFixed(6)));
        setLng(Number(loc.lng.toFixed(6)));
        setAddress(data.results[0].formatted_address || address);
        toast.success("Pinned location on map");
      } else if (address.toLowerCase().includes("ubdt")) {
        setLat(14.4644);
        setLng(75.9218);
        setAddress("UBDT College of Engineering, Vidyanagar, Davanagere");
        toast.success("Pinned UBDT College of Engineering, Davanagere");
      } else {
        toast.error("Could not find that landmark. Please click directly on the map.");
      }
    } catch {
      toast.error("Geocoding request failed. Please click directly on the map.");
    } finally {
      setSearchingAddress(false);
    }
  };

  const checkDuplicatesAndNext = async () => {
    if (lat === null || lng === null) {
      toast.error("Please select a location on the map or use GPS.");
      return;
    }
    setDupLoading(true);
    try {
      const matches = await civicApi.checkDuplicates({ lat, lng, category });
      setDuplicates(matches);
      setStep(3);
    } catch {
      setDuplicates([]);
      setStep(3);
    } finally {
      setDupLoading(false);
    }
  };

  const handleAutoDraftAI = () => {
    const locText = address || "the reported location";
    const severity = aiResult?.severityEstimate || "Moderate";
    const risk = aiResult?.safetyRiskEstimate || "Moderate";

    setTitle(`${category} reported near ${locText}`);
    setDescription(
      `A ${severity.toLowerCase()}-severity ${category.toLowerCase()} issue was observed at ${locText} (coordinates: ${lat ?? "N/A"}, ${lng ?? "N/A"}). ` +
        `AI assessment indicates ${risk.toLowerCase()} public safety risk. Immediate municipal inspection and repair are requested to prevent inconvenience or hazards to pedestrians and commuters.`
    );
    toast.success("AI drafted title and description—feel free to edit.");
  };

  const handleSubmitReport = async () => {
    if (!title.trim() || !description.trim()) {
      toast.error("Please provide both a title and description.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await civicApi.createComplaint({
        title,
        description,
        category,
        lat: lat ?? 28.6315,
        lng: lng ?? 77.2167,
        address: address || "Pinned Map Location",
        imageUrl: imagePreview,
        aiAnalysis: aiResult || {
          detectedCategory: category,
          confidence: 0,
          severityEstimate: "Moderate",
          safetyRiskEstimate: "Moderate",
          observations: [],
          limitations: ["Manual categorisation"],
          requiresHumanReview: true,
          analyzedAt: new Date().toISOString(),
          status: "unavailable",
        },
      });
      setCreatedCase(result);
      toast.success(`Complaint ${result.caseNumber} submitted!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["citizen"]}>
      <DashboardShell
        role="citizen"
        title="Report an Infrastructure Issue"
        breadcrumbs={[
          { label: "Citizen Portal", href: "/citizen" },
          { label: "Report an Issue" },
        ]}
      >
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Stepper */}
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#64748B] mb-2">
              <span>
                Step {step + 1} of {STEPS.length}:{" "}
                <strong className="text-[#102A43]">{STEPS[step]}</strong>
              </span>
              <span>{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
              <div
                className="h-full bg-[#0D9488] transition-all duration-300"
                style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Created Success State */}
          {createdCase ? (
            <Card className="border-green-200 bg-green-50/30">
              <CardContent className="p-8 text-center space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-[#16A34A]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-bold text-[#102A43]">
                  Complaint Submitted Successfully
                </h2>
                <p className="text-sm text-[#64748B]">
                  Case ID:{" "}
                  <span className="font-mono font-bold text-[#102A43]">
                    {createdCase.caseNumber}
                  </span>{" "}
                  · Initial Status: <StatusBadge status={createdCase.status} />
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Button
                    onClick={() => router.push(`/citizen/cases/${createdCase.id}`)}
                  >
                    Track Complaint
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => router.push("/citizen")}
                  >
                    Return to Dashboard
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>{STEPS[step]}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* STEP 0: Capture Evidence */}
                {step === 0 && (
                  <div className="space-y-4">
                    <label className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#CBD5E1] bg-[#F5F7FA] p-8 text-center cursor-pointer hover:border-[#0D9488]">
                      <Upload className="h-8 w-8 text-[#173B57] mb-2" />
                      <span className="text-sm font-semibold text-[#102A43]">
                        Upload or Capture Issue Photograph
                      </span>
                      <span className="mt-1 text-xs text-[#64748B]">
                        JPG, PNG, or WebP · Max 10MB
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        capture="environment"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>

                    {imagePreview && (
                      <div className="space-y-2">
                        <img
                          src={imagePreview}
                          alt="Uploaded issue preview"
                          className="max-h-64 w-full rounded-lg object-cover border border-[#E2E8F0]"
                        />
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setImagePreview("");
                              setSelectedFile(null);
                            }}
                          >
                            Remove Image
                          </Button>
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end">
                      <Button
                        disabled={!selectedFile || aiLoading}
                        onClick={runAIAnalysis}
                      >
                        {aiLoading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Analyzing with AI...
                          </>
                        ) : (
                          <>
                            Analyze & Continue
                            <ChevronRight className="h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}

                {/* STEP 1: AI Issue Detection */}
                {step === 1 && aiResult && (
                  <div className="space-y-4">
                    {aiResult.status === "failed" ? (
                      <div className="rounded-md border border-red-200 bg-red-50 p-4 text-xs text-red-800 flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold">AI Detection Unavailable</p>
                          <p>{aiResult.errorMessage}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#102A43]">
                            <Brain className="h-4 w-4 text-[#0D9488]" />
                            Detected: {aiResult.detectedCategory}
                          </span>
                          <span className="text-xs font-semibold text-[#0D9488]">
                            {aiResult.confidence}% Confidence
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="rounded bg-white p-2 border border-[#E2E8F0]">
                            <span className="text-[#64748B]">Severity: </span>
                            <strong className="text-[#102A43]">
                              {aiResult.severityEstimate}
                            </strong>
                          </div>
                          <div className="rounded bg-white p-2 border border-[#E2E8F0]">
                            <span className="text-[#64748B]">Safety Risk: </span>
                            <strong className="text-[#102A43]">
                              {aiResult.safetyRiskEstimate}
                            </strong>
                          </div>
                        </div>
                        <p className="text-[11px] text-[#64748B]">
                          <strong>Limitations:</strong>{" "}
                          {aiResult.limitations.join(" ")}
                        </p>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#102A43]">
                        Confirm or Correct Issue Category
                      </label>
                      <select
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as IssueCategory)
                        }
                        className="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-sm"
                      >
                        {ISSUE_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex justify-between">
                      <Button variant="outline" onClick={() => setStep(0)}>
                        <ChevronLeft className="h-4 w-4" />
                        Back
                      </Button>
                      <Button onClick={() => setStep(2)}>
                        Next: Location
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}

                {/* STEP 2: Issue Location */}
                {step === 2 && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleUseCurrentLocation}
                      >
                        <MapPin className="h-4 w-4 text-[#0D9488]" />
                        Use Current Location
                      </Button>
                      {lat !== null && lng !== null && (
                        <span className="font-mono text-xs text-[#64748B]">
                          {lat}, {lng}
                        </span>
                      )}
                    </div>

                    {gpsError && (
                      <p className="rounded bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-800">
                        {gpsError}
                      </p>
                    )}

                    <LocationPicker
                      lat={lat}
                      lng={lng}
                      onChange={(newLat, newLng) => {
                        setLat(newLat);
                        setLng(newLng);
                      }}
                    />

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#102A43]">
                        Landmark / Address Description
                      </label>
                      <div className="flex gap-2">
                        <Input
                          placeholder="e.g., near ubdt clg"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleFindOnMap}
                          disabled={searchingAddress}
                        >
                          {searchingAddress ? "Finding..." : "Find on Map"}
                        </Button>
                      </div>
                    </div>

                    <div className="flex justify-between">
                      <Button variant="outline" onClick={() => setStep(1)}>
                        <ChevronLeft className="h-4 w-4" />
                        Back
                      </Button>
                      <Button
                        onClick={checkDuplicatesAndNext}
                        disabled={dupLoading}
                      >
                        {dupLoading ? "Checking duplicates..." : "Next: Duplicate Check"}
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}

                {/* STEP 3: Duplicate Check */}
                {step === 3 && (
                  <div className="space-y-4">
                    {duplicates.length === 0 ? (
                      <div className="rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] p-6 text-center text-xs text-[#64748B]">
                        No nearby duplicate reports found for {category}. You may
                        continue as a new report.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <p className="text-xs text-[#64748B]">
                          We found {duplicates.length} existing {category} report(s)
                          nearby. Final grouping is subject to reviewer confirmation.
                        </p>
                        {duplicates.map((d) => (
                          <div
                            key={d.id}
                            className="flex flex-col sm:flex-row gap-3 rounded-lg border border-[#E2E8F0] p-3"
                          >
                            <img
                              src={d.imageUrl}
                              alt={d.title}
                              className="h-20 w-24 rounded object-cover shrink-0"
                            />
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-semibold">
                                  {d.caseNumber}
                                </span>
                                <StatusBadge status={d.status} />
                              </div>
                              <p className="text-sm font-semibold text-[#102A43]">
                                {d.title}
                              </p>
                              <p className="text-xs text-[#64748B]">
                                {d.supportingReportsCount} supporting citizens ·{" "}
                                {d.location.address}
                              </p>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                toast.success(
                                  `Added your support to ${d.caseNumber}`
                                );
                                router.push(`/citizen/cases/${d.id}`);
                              }}
                            >
                              <CopyCheck className="h-3.5 w-3.5" />
                              Support Existing
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex justify-between">
                      <Button variant="outline" onClick={() => setStep(2)}>
                        <ChevronLeft className="h-4 w-4" />
                        Back
                      </Button>
                      <Button onClick={() => setStep(4)}>
                        Continue as New Report
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}

                {/* STEP 4: Complaint Details */}
                {step === 4 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between rounded-md border border-[#E2E8F0] bg-[#F5F7FA] p-3">
                      <span className="text-xs text-[#64748B]">
                        Let AI draft the title and description from your photo,
                        category, and location.
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleAutoDraftAI}
                      >
                        <Brain className="h-3.5 w-3.5 text-[#0D9488]" />
                        Auto-Draft with AI
                      </Button>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#102A43]">
                        Complaint Title
                      </label>
                      <Input
                        placeholder="Brief summary of the issue"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#102A43]">
                        Detailed Description
                      </label>
                      <Textarea
                        placeholder="Describe the severity, traffic/pedestrian impact, and exact spot..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                    </div>
                    <div className="flex justify-between">
                      <Button variant="outline" onClick={() => setStep(3)}>
                        <ChevronLeft className="h-4 w-4" />
                        Back
                      </Button>
                      <Button
                        onClick={() => {
                          if (!title.trim() || !description.trim()) {
                            toast.error("Please fill in title and description.");
                            return;
                          }
                          setStep(5);
                        }}
                      >
                        Review & Submit
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}

                {/* STEP 5: Review & Submit */}
                {step === 5 && (
                  <div className="space-y-4">
                    <div className="rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] p-4 space-y-2 text-xs">
                      <p>
                        <strong>Category:</strong> {category}
                      </p>
                      <p>
                        <strong>Title:</strong> {title}
                      </p>
                      <p>
                        <strong>Description:</strong> {description}
                      </p>
                      <p>
                        <strong>Location:</strong> {address || "Pinned Map"} ({lat},{" "}
                        {lng})
                      </p>
                    </div>
                    <div className="flex justify-between">
                      <Button variant="outline" onClick={() => setStep(4)}>
                        <ChevronLeft className="h-4 w-4" />
                        Back
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={handleSubmitReport}
                        disabled={submitting}
                      >
                        {submitting ? "Submitting..." : "Submit Civic Report"}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </DashboardShell>
    </ProtectedRoute>
  );
}
