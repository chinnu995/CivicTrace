import http from "node:http";
import { verifyRepairEvidence } from "./verification";

const PORT = Number(process.env.PORT || 4000);
const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
const otpStore = new Map<string, { code: string; expiresAt: number }>();

interface ComplaintRecord {
  id: string;
  caseNumber: string;
  title: string;
  description: string;
  category: string;
  status: string;
  priority: string;
  priorityBreakdown: {
    overallScore: number;
    level: string;
    overrideLevel?: string;
    overrideReason?: string;
    lastCalculatedAt: string;
    reasons: string[];
    components: {
      damageSeverity: number;
      publicSafetyRisk: number;
      repeatReports: number;
      waitingTime: number;
    };
  };
  location: { lat: number; lng: number; address: string; ward?: string };
  imageUrl: string;
  citizenId: string;
  citizenName: string;
  supportingReportsCount: number;
  departmentId?: string;
  departmentName?: string;
  assignedWorkerName?: string;
  createdAt: string;
  updatedAt: string;
  aiAnalysis: Record<string, unknown>;
  repairEvidence?: Array<Record<string, unknown>>;
  timeline: Array<Record<string, unknown>>;
}

const departments = [
  {
    id: "dept-roads",
    name: "Roads & Highways Division",
    code: "RHD",
    activeWorkers: 18,
    assignedCases: 42,
    pendingCases: 14,
    resolvedCases: 28,
    overdueCases: 3,
    resolutionRate: 84,
    avgResolutionHours: 38,
  },
  {
    id: "dept-water",
    name: "Water Supply & Drainage",
    code: "WSD",
    activeWorkers: 14,
    assignedCases: 31,
    pendingCases: 9,
    resolvedCases: 22,
    overdueCases: 2,
    resolutionRate: 79,
    avgResolutionHours: 44,
  },
  {
    id: "dept-lighting",
    name: "Streetlight & Electrical",
    code: "SLE",
    activeWorkers: 10,
    assignedCases: 24,
    pendingCases: 5,
    resolvedCases: 19,
    overdueCases: 1,
    resolutionRate: 91,
    avgResolutionHours: 22,
  },
  {
    id: "dept-sanitation",
    name: "Solid Waste & Sanitation",
    code: "SWS",
    activeWorkers: 22,
    assignedCases: 38,
    pendingCases: 8,
    resolvedCases: 30,
    overdueCases: 1,
    resolutionRate: 88,
    avgResolutionHours: 16,
  },
];

const complaints: ComplaintRecord[] = [
  {
    id: "cmp-101",
    caseNumber: "CT-2026-0101",
    title: "Deep pothole near Central Metro Gate 2",
    description:
      "Large water-filled pothole on the main arterial lane causing two-wheeler skids.",
    category: "Pothole",
    status: "Awaiting Verification",
    priority: "Critical",
    priorityBreakdown: {
      overallScore: 91,
      level: "Critical",
      lastCalculatedAt: new Date().toISOString(),
      reasons: ["Severe carriageway depression", "High-footfall metro exit"],
      components: {
        damageSeverity: 92,
        publicSafetyRisk: 95,
        repeatReports: 88,
        waitingTime: 78,
      },
    },
    location: {
      lat: 28.6315,
      lng: 77.2167,
      address: "Outer Circle, Connaught Place, Gate 2",
      ward: "Ward 44 - Central",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80",
    citizenId: "usr-cit-01",
    citizenName: "Aarav Sharma",
    supportingReportsCount: 4,
    departmentId: "dept-roads",
    departmentName: "Roads & Highways Division",
    assignedWorkerName: "Rajesh Kumar",
    createdAt: "2026-12-11T09:15:00Z",
    updatedAt: "2026-12-13T17:45:00Z",
    aiAnalysis: {
      detectedCategory: "Pothole",
      confidence: 94,
      severityEstimate: "Severe",
      safetyRiskEstimate: "Critical",
      observations: ["Irregular asphalt fracture"],
      limitations: ["Surface imagery only"],
      requiresHumanReview: true,
      analyzedAt: "2026-12-11T09:15:22Z",
      status: "success",
    },
    timeline: [],
  },
];

const notifications = [
  {
    id: "notif-1",
    title: "Repair Ready for Verification",
    message: "Case CT-2026-0101 has been repaired and awaits citizen verification.",
    type: "verification_requested",
    caseId: "cmp-101",
    caseNumber: "CT-2026-0101",
    isRead: false,
    createdAt: new Date().toISOString(),
  },
];

function sendJson(res: http.ServerResponse, status: number, data: unknown) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
  });
  res.end(JSON.stringify(data));
}

function readBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,Authorization",
    });
    res.end();
    return;
  }

  const url = new URL(req.url || "/", `http://localhost:${PORT}`);
  const path = url.pathname;
  const method = req.method || "GET";

  if (method === "GET" && path === "/api/health") {
    return sendJson(res, 200, {
      status: "ok",
      service: "CivicTrace AI Node.js Backend",
      timestamp: new Date().toISOString(),
    });
  }

  if (method === "GET" && path === "/api/public/stats") {
    const resolved = complaints.filter((c) => c.status === "Resolved").length;
    return sendJson(res, 200, {
      totalReported: complaints.length,
      casesResolved: resolved,
      activeIssues: complaints.length - resolved,
      citizenVerifiedResolutions: resolved,
      publicResolutionRate: complaints.length
        ? Number(((resolved / complaints.length) * 100).toFixed(1))
        : 0,
    });
  }

  if (method === "GET" && path === "/api/public/complaints") {
    return sendJson(
      res,
      200,
      complaints.map((c) => ({
        ...c,
        citizenName: "Verified Citizen",
        citizenId: "redacted",
      }))
    );
  }

  if (method === "GET" && path === "/api/complaints") {
    return sendJson(res, 200, complaints);
  }

  if (method === "POST" && path === "/api/complaints") {
    const body = await readBody(req);
    const created: ComplaintRecord = {
      id: `cmp-${Date.now()}`,
      caseNumber: `CT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      title: String(body.title || "Untitled Issue"),
      description: String(body.description || ""),
      category: String(body.category || "Other"),
      status: "Submitted",
      priority: "High",
      priorityBreakdown: {
        overallScore: 72,
        level: "High",
        lastCalculatedAt: new Date().toISOString(),
        reasons: ["Newly submitted civic infrastructure report"],
        components: {
          damageSeverity: 75,
          publicSafetyRisk: 72,
          repeatReports: 20,
          waitingTime: 10,
        },
      },
      location: {
        lat: Number(body.lat || 28.6315),
        lng: Number(body.lng || 77.2167),
        address: String(body.address || "Pinned Location"),
      },
      imageUrl: String(body.imageUrl || ""),
      citizenId: "usr-cit-01",
      citizenName: "Citizen User",
      supportingReportsCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      aiAnalysis: (body.aiAnalysis as Record<string, unknown>) || {},
      timeline: [],
    };
    complaints.unshift(created);
    created.timeline.push({
      id: `aud-${Date.now()}`,
      caseId: created.id,
      caseNumber: created.caseNumber,
      eventType: "complaint_submitted",
      title: "Complaint Submitted",
      description: `Citizen submitted ${created.category} report at ${created.location.address}.`,
      actorName: created.citizenName,
      actorRole: "citizen",
      statusTo: "Submitted",
      timestamp: created.createdAt,
    });
    return sendJson(res, 201, created);
  }

  if (method === "GET" && path.startsWith("/api/complaints/")) {
    const id = path.split("/")[3];
    const found = complaints.find((c) => c.id === id || c.caseNumber === id);
    if (!found) return sendJson(res, 404, { error: "Complaint not found" });
    return sendJson(res, 200, found);
  }

  if (method === "PATCH" && path.endsWith("/status")) {
    const id = path.split("/")[3];
    const body = await readBody(req);
    const found = complaints.find((c) => c.id === id);
    if (!found) return sendJson(res, 404, { error: "Complaint not found" });
    const prevStatus = found.status;
    found.status = String(body.status || found.status);
    found.updatedAt = new Date().toISOString();
    found.timeline.push({
      id: `aud-${Date.now()}`,
      caseId: found.id,
      caseNumber: found.caseNumber,
      eventType:
        found.status === "Reopened"
          ? "complaint_reopened"
          : found.status === "Resolved"
          ? "citizen_verified"
          : "reviewer_approved",
      title: `Status updated to ${found.status}`,
      description: String(body.reason || `Transitioned from ${prevStatus} to ${found.status}`),
      actorName: String(body.actorName || "Authorised User"),
      actorRole: String(body.actorRole || "admin"),
      departmentName: found.departmentName,
      statusFrom: prevStatus,
      statusTo: found.status,
      reason: body.reason ? String(body.reason) : undefined,
      timestamp: found.updatedAt,
    });
    return sendJson(res, 200, found);
  }

  if (method === "POST" && path.endsWith("/repair")) {
    const id = path.split("/")[3];
    const body = await readBody(req);
    const found = complaints.find((c) => c.id === id);
    if (!found) return sendJson(res, 404, { error: "Complaint not found" });

    const afterImageUrl = String(body.afterImageUrl || "");
    const workNotes = String(body.workNotes || "");
    if (!afterImageUrl || !workNotes) {
      return sendJson(res, 400, {
        error: "afterImageUrl and workNotes are required",
      });
    }

    const aiResult = await verifyRepairEvidence({
      beforeImageUrl: found.imageUrl,
      afterImageUrl,
      category: found.category,
      description: found.description,
      originalLat: found.location.lat,
      originalLng: found.location.lng,
      repairLat:
        typeof body.repairLat === "number" ? body.repairLat : undefined,
      repairLng:
        typeof body.repairLng === "number" ? body.repairLng : undefined,
      workNotes,
    });

    const nextStatus =
      aiResult.verificationStatus === "PASSED"
        ? "Awaiting Verification"
        : aiResult.verificationStatus === "WRONG_LOCATION" ||
          aiResult.verificationStatus === "ISSUE_NOT_RESOLVED"
        ? "In Progress"
        : "Under Review";

    found.status = nextStatus;
    found.updatedAt = new Date().toISOString();
    found.repairEvidence = [
      ...(found.repairEvidence || []),
      {
        id: `rep-${Date.now()}`,
        attemptNumber: (found.repairEvidence?.length || 0) + 1,
        beforeImageUrl: found.imageUrl,
        afterImageUrl,
        submittedAt: new Date().toISOString(),
        workerName: found.assignedWorkerName || "Field Worker",
        workNotes,
        aiComparison: aiResult,
      },
    ];
    return sendJson(res, 200, found);
  }

  if (method === "GET" && path === "/api/departments") {
    return sendJson(res, 200, departments);
  }

  if (method === "GET" && path === "/api/duplicates") {
    return sendJson(res, 200, []);
  }

  if (method === "GET" && path === "/api/notifications") {
    return sendJson(res, 200, notifications);
  }

  if (method === "PATCH" && path === "/api/notifications/read-all") {
    notifications.forEach((n) => (n.isRead = true));
    return sendJson(res, 200, { ok: true });
  }

  if (method === "GET" && path === "/api/audit") {
    const allEvents = complaints
      .flatMap((c) =>
        (c.timeline || []).map((ev) => ({
          ...ev,
          caseNumber: c.caseNumber,
          departmentName: c.departmentName || "Unassigned",
        }))
      )
      .sort(
        (a, b) =>
          new Date(String((b as Record<string, unknown>).timestamp || 0)).getTime() -
          new Date(String((a as Record<string, unknown>).timestamp || 0)).getTime()
      );
    return sendJson(res, 200, allEvents);
  }

  if (method === "POST" && path === "/api/ai/generate-report") {
    const body = await readBody(req);
    const category = String(body.category || "Public infrastructure damage");
    const address = String(body.address || "Reported location");
    const informalText = String(body.informalText || "");
    const severity = String(body.severity || "High");

    return sendJson(res, 200, {
      complaint_title: `${category} Reported Near ${address}`,
      issue_category: category,
      formal_description:
        informalText.trim() ||
        `The citizen reports a ${category.toLowerCase()} issue at ${address} requiring municipal inspection.`,
      visual_observations: [
        `Submitted photograph shows ${category.toLowerCase()} conditions`,
      ],
      citizen_reported_claims: [
        informalText.trim() || `Reported at ${address}`,
      ],
      potential_safety_impact: `Potential public safety and commuter hazard (${severity} estimated severity).`,
      suggested_department:
        category.toLowerCase().includes("water") ||
        category.toLowerCase().includes("drain")
          ? "Water Supply & Drainage"
          : category.toLowerCase().includes("light")
          ? "Streetlight & Electrical"
          : category.toLowerCase().includes("garbage")
          ? "Solid Waste & Sanitation"
          : "Roads & Highways Division",
      suggested_priority: severity === "Severe" ? "Critical" : "High",
      priority_explanation:
        "Prioritised based on reported location, category, and AI-estimated severity.",
      recommended_action: `Dispatch municipal inspection team to ${address}, assess ${category.toLowerCase()}, and execute corrective repair.`,
      missing_information: informalText.trim()
        ? []
        : ["Additional citizen remarks on duration of issue"],
    });
  }

  if (method === "GET" && path === "/api/locations/search") {
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();
    if (!q || q.length < 2) {
      return sendJson(res, 200, []);
    }
    const karnatakaPlaces = [
      {
        id: "loc-ubdt",
        name: "UBDT College of Engineering",
        kannadaName: "ಯುಬಿಡಿಟಿ ಎಂಜಿನಿಯರಿಂಗ್ ಕಾಲೇಜು",
        type: "Locality / Campus",
        parent: "Vidyanagar, Davanagere, Karnataka",
        ward: "Ward 12 - Vidyanagar",
        pinCode: "577004",
        lat: 14.4472,
        lng: 75.9189,
      },
      {
        id: "loc-gmit",
        name: "GM University (GMIT)",
        kannadaName: "ಜಿಎಂ ವಿಶ್ವವಿದ್ಯಾಲಯ",
        type: "Locality / Campus",
        parent: "P.B. Road, Davanagere, Karnataka",
        ward: "Ward 18 - Karur",
        pinCode: "577006",
        lat: 14.4712,
        lng: 75.8878,
      },
      {
        id: "loc-biet",
        name: "BIET College",
        kannadaName: "ಬಿಐಇಟಿ ಕಾಲೇಜು",
        type: "Locality / Campus",
        parent: "Shamanur Road, Davanagere, Karnataka",
        ward: "Ward 11 - Shamanur",
        pinCode: "577004",
        lat: 14.4452,
        lng: 75.9022,
      },
      {
        id: "loc-dvg-bus",
        name: "Davanagere KSRTC Bus Stand",
        kannadaName: "ದಾವಣಗೆರೆ ಬಸ್ ನಿಲ್ದಾಣ",
        type: "City Center",
        parent: "Davanagere, Karnataka",
        ward: "Ward 08 - Central",
        pinCode: "577002",
        lat: 14.4663,
        lng: 75.9242,
      },
      {
        id: "loc-mcc-b",
        name: "MCC B Block",
        kannadaName: "ಎಂಸಿಸಿ ಬಿ ಬ್ಲಾಕ್",
        type: "Ward / Locality",
        parent: "Davanagere, Karnataka",
        ward: "Ward 14 - MCC B Block",
        pinCode: "577004",
        lat: 14.4662,
        lng: 75.9245,
      },
      {
        id: "loc-blr",
        name: "Bengaluru",
        kannadaName: "ಬೆಂಗಳೂರು",
        type: "City",
        parent: "Bengaluru Urban, Karnataka",
        pinCode: "560001",
        lat: 12.9716,
        lng: 77.5946,
      },
    ];
    const matches = karnatakaPlaces.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.parent.toLowerCase().includes(q) ||
        (p.ward && p.ward.toLowerCase().includes(q)) ||
        (p.pinCode && p.pinCode.includes(q)) ||
        (p.kannadaName && p.kannadaName.includes(q))
    );
    return sendJson(res, 200, matches);
  }

  if (method === "GET" && path === "/api/locations/reverse") {
    const lat = Number(url.searchParams.get("lat"));
    const lng = Number(url.searchParams.get("lng"));
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return sendJson(res, 400, { error: "Valid lat and lng are required" });
    }
    return sendJson(res, 200, {
      id: `rev-${Date.now()}`,
      name: "Pinned GPS Location",
      formattedAddress: `Davanagere, Karnataka (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
      lat,
      lng,
    });
  }

  if (method === "POST" && path === "/api/auth/send-code") {
    const body = await readBody(req);
    const email = String(body.email || "").trim().toLowerCase();
    const purpose = String(body.purpose || "verification");
    if (!email) {
      return sendJson(res, 400, { error: "Email is required" });
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    otpStore.set(email, { code, expiresAt: Date.now() + 10 * 60 * 1000 });

    try {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "CivicTrace AI <onboarding@resend.dev>",
          to: [email],
          subject:
            purpose === "forgot_password"
              ? "CivicTrace AI — Password Reset Code"
              : "CivicTrace AI — Email Verification Code",
          html: `<div style="font-family:Inter,sans-serif;padding:20px">
            <h2 style="color:#102A43">CivicTrace AI Verification</h2>
            <p>Your 6-digit verification code is:</p>
            <p style="font-size:28px;font-weight:bold;letter-spacing:4px;color:#0D9488">${code}</p>
            <p style="color:#64748B;font-size:12px">This code expires in 10 minutes.</p>
          </div>`,
        }),
      });
      if (!resendRes.ok) {
        const errText = await resendRes.text();
        return sendJson(res, 502, {
          error: `Resend email failed: ${errText}`,
        });
      }
      return sendJson(res, 200, {
        ok: true,
        message: `Verification code sent to ${email}`,
      });
    } catch (err) {
      return sendJson(res, 500, {
        error: err instanceof Error ? err.message : "Failed to send email",
      });
    }
  }

  if (method === "POST" && path === "/api/auth/verify-code") {
    const body = await readBody(req);
    const email = String(body.email || "").trim().toLowerCase();
    const code = String(body.code || "").trim();
    const record = otpStore.get(email);
    if (!record || record.code !== code || Date.now() > record.expiresAt) {
      return sendJson(res, 400, { error: "Invalid or expired verification code" });
    }
    otpStore.delete(email);
    return sendJson(res, 200, { ok: true, verified: true });
  }

  return sendJson(res, 404, { error: "Endpoint not found", path });
});

server.listen(PORT, () => {
  console.log(`CivicTrace AI Node.js Backend listening on http://localhost:${PORT}`);
});
