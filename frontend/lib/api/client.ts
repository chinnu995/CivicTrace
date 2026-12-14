import {
  AIAnalysisResult,
  Complaint,
  ComplaintStatus,
  Department,
  DuplicateCandidate,
  IssueCategory,
  NotificationItem,
  PriorityLevel,
  PublicStats,
  RepairComparisonAI,
  UserProfile,
} from "@/types/civic";
import {
  DEMO_COMPLAINTS,
  DEMO_DEPARTMENTS,
  DEMO_DUPLICATES,
  DEMO_NOTIFICATIONS,
  DEMO_PUBLIC_STATS,
  DEMO_USERS,
} from "./mock-data";

export const IS_DEMO_MODE =
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" ||
  !process.env.NEXT_PUBLIC_API_BASE_URL;

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

async function request<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  if (IS_DEMO_MODE) {
    throw new Error("Direct HTTP request called in Demo Mode");
  }
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    throw new Error(
      errBody || `API request failed with status ${res.status}`
    );
  }
  return res.json() as Promise<T>;
}

// In-memory store for Demo Mode mutations so the UI reflects changes cleanly
let demoComplaints = [...DEMO_COMPLAINTS];
const demoDuplicates = [...DEMO_DUPLICATES];
let demoNotifications = [...DEMO_NOTIFICATIONS];

export const civicApi = {
  isDemoMode: IS_DEMO_MODE,

  async getPublicStats(): Promise<PublicStats> {
    if (IS_DEMO_MODE) return DEMO_PUBLIC_STATS;
    return request<PublicStats>("/api/public/stats");
  },

  async getPublicComplaints(): Promise<Complaint[]> {
    if (IS_DEMO_MODE) {
      // Return sanitised public complaints
      return demoComplaints.map((c) => ({
        ...c,
        citizenName: "Verified Citizen",
        citizenId: "redacted",
      }));
    }
    return request<Complaint[]>("/api/public/complaints");
  },

  async getComplaints(): Promise<Complaint[]> {
    if (IS_DEMO_MODE) return [...demoComplaints];
    return request<Complaint[]>("/api/complaints");
  },

  async getComplaintById(id: string): Promise<Complaint | null> {
    if (IS_DEMO_MODE) {
      return (
        demoComplaints.find((c) => c.id === id || c.caseNumber === id) || null
      );
    }
    return request<Complaint>(`/api/complaints/${id}`);
  },

  async analyzeIssueImage(file: File): Promise<AIAnalysisResult> {
    if (IS_DEMO_MODE) {
      await new Promise((r) => setTimeout(r, 900));
      const lower = file.name.toLowerCase();
      let category: IssueCategory = "Other";
      let confidence = 48;
      if (lower.includes("pothole")) {
        category = "Pothole";
        confidence = 91;
      } else if (lower.includes("light")) {
        category = "Broken streetlight";
        confidence = 89;
      } else if (lower.includes("garbage") || lower.includes("waste")) {
        category = "Garbage accumulation";
        confidence = 92;
      } else if (lower.includes("drain") || lower.includes("water")) {
        category = "Damaged drainage";
        confidence = 87;
      } else if (lower.includes("road") || lower.includes("crack")) {
        category = "Damaged road";
        confidence = 85;
      }

      return {
        detectedCategory: category,
        confidence,
        severityEstimate: "High",
        safetyRiskEstimate: "High",
        observations: [
          "Surface structural anomaly detected in uploaded photograph",
          "Potential pedestrian or vehicular hazard identified",
        ],
        limitations: [
          "Demo Mode AI adapter: connect live Vision API for pixel-level inference",
          "Subsurface conditions cannot be determined from surface imagery",
        ],
        requiresHumanReview: true,
        analyzedAt: new Date().toISOString(),
        status: "success",
      };
    }
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetch(`${API_BASE}/api/ai/analyze-issue`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) throw new Error("AI analysis service failed");
    return res.json();
  },

  async checkDuplicates(params: {
    lat: number;
    lng: number;
    category: IssueCategory;
  }): Promise<Complaint[]> {
    if (IS_DEMO_MODE) {
      return demoComplaints.filter((c) => c.category === params.category);
    }
    return request<Complaint[]>("/api/complaints/duplicates/check", {
      method: "POST",
      body: JSON.stringify(params),
    });
  },

  async createComplaint(payload: {
    title: string;
    description: string;
    category: IssueCategory;
    lat: number;
    lng: number;
    address: string;
    imageUrl: string;
    aiAnalysis: AIAnalysisResult;
  }): Promise<Complaint> {
    if (IS_DEMO_MODE) {
      const newCase: Complaint = {
        id: `cmp-${Date.now()}`,
        caseNumber: `CT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        title: payload.title,
        description: payload.description,
        category: payload.category,
        status: "Submitted",
        priority: "High",
        priorityBreakdown: {
          overallScore: 72,
          level: "High",
          lastCalculatedAt: new Date().toISOString(),
          reasons: [
            "AI-estimated high damage severity",
            "Newly submitted civic infrastructure report",
          ],
          components: {
            damageSeverity: 75,
            publicSafetyRisk: 72,
            repeatReports: 20,
            waitingTime: 10,
          },
        },
        location: {
          lat: payload.lat,
          lng: payload.lng,
          address: payload.address,
          ward: "Ward 44 - Central",
        },
        imageUrl: payload.imageUrl,
        citizenId: DEMO_USERS.citizen.id,
        citizenName: DEMO_USERS.citizen.name,
        supportingReportsCount: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        aiAnalysis: payload.aiAnalysis,
        timeline: [
          {
            id: `tl-${Date.now()}`,
            caseId: `cmp-${Date.now()}`,
            eventType: "complaint_submitted",
            title: "Complaint Submitted",
            description: "Citizen submitted new infrastructure report.",
            actorName: DEMO_USERS.citizen.name,
            actorRole: "citizen",
            timestamp: new Date().toISOString(),
            statusTo: "Submitted",
          },
        ],
      };
      demoComplaints = [newCase, ...demoComplaints];
      return newCase;
    }
    return request<Complaint>("/api/complaints", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateComplaintStatus(
    id: string,
    status: ComplaintStatus,
    reason?: string
  ): Promise<Complaint> {
    if (IS_DEMO_MODE) {
      const idx = demoComplaints.findIndex((c) => c.id === id);
      if (idx === -1) throw new Error("Complaint not found");
      const updated: Complaint = {
        ...demoComplaints[idx],
        status,
        updatedAt: new Date().toISOString(),
        timeline: [
          ...demoComplaints[idx].timeline,
          {
            id: `tl-${Date.now()}`,
            caseId: id,
            eventType:
              status === "Reopened"
                ? "complaint_reopened"
                : status === "Resolved"
                ? "citizen_verified"
                : "reviewer_approved",
            title: `Status updated to ${status}`,
            description: reason || `Case status transitioned to ${status}.`,
            actorName: "System / Authorised User",
            actorRole: "admin",
            timestamp: new Date().toISOString(),
            statusFrom: demoComplaints[idx].status,
            statusTo: status,
            reason,
          },
        ],
      };
      demoComplaints[idx] = updated;
      return updated;
    }
    return request<Complaint>(`/api/complaints/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, reason }),
    });
  },

  async overridePriority(
    id: string,
    level: PriorityLevel,
    reason: string
  ): Promise<Complaint> {
    if (IS_DEMO_MODE) {
      const idx = demoComplaints.findIndex((c) => c.id === id);
      if (idx === -1) throw new Error("Complaint not found");
      const updated: Complaint = {
        ...demoComplaints[idx],
        priority: level,
        priorityBreakdown: {
          ...demoComplaints[idx].priorityBreakdown,
          overrideLevel: level,
          overrideReason: reason,
        },
        updatedAt: new Date().toISOString(),
      };
      demoComplaints[idx] = updated;
      return updated;
    }
    return request<Complaint>(`/api/complaints/${id}/priority-override`, {
      method: "POST",
      body: JSON.stringify({ level, reason }),
    });
  },

  async assignDepartment(
    id: string,
    departmentId: string,
    departmentName: string,
    workerName?: string
  ): Promise<Complaint> {
    if (IS_DEMO_MODE) {
      const idx = demoComplaints.findIndex((c) => c.id === id);
      if (idx === -1) throw new Error("Complaint not found");
      const updated: Complaint = {
        ...demoComplaints[idx],
        departmentId,
        departmentName,
        assignedWorkerName: workerName || demoComplaints[idx].assignedWorkerName,
        status: "Assigned",
        updatedAt: new Date().toISOString(),
      };
      demoComplaints[idx] = updated;
      return updated;
    }
    return request<Complaint>(`/api/complaints/${id}/assign`, {
      method: "POST",
      body: JSON.stringify({ departmentId, workerName }),
    });
  },

  async submitRepairEvidence(
    id: string,
    payload: { afterImageUrl: string; workNotes: string }
  ): Promise<Complaint> {
    if (IS_DEMO_MODE) {
      const idx = demoComplaints.findIndex((c) => c.id === id);
      if (idx === -1) throw new Error("Complaint not found");
      const prev = demoComplaints[idx];
      const aiComparison: RepairComparisonAI = {
        assessment: "Visible Improvement",
        sceneConsistency: "High",
        confidence: 88,
        beforeObservations: ["Original infrastructure damage visible"],
        afterObservations: ["Surface appears restored and cleared"],
        warnings: [],
        limitations: [
          "AI comparison cannot guarantee structural safety; citizen & human review required",
        ],
        humanReviewRequired: true,
        analyzedAt: new Date().toISOString(),
        status: "success",
      };
      const updated: Complaint = {
        ...prev,
        status: "Awaiting Verification",
        updatedAt: new Date().toISOString(),
        repairEvidence: [
          ...(prev.repairEvidence || []),
          {
            id: `rep-${Date.now()}`,
            attemptNumber: (prev.repairEvidence?.length || 0) + 1,
            beforeImageUrl: prev.imageUrl,
            afterImageUrl: payload.afterImageUrl,
            submittedAt: new Date().toISOString(),
            workerId: DEMO_USERS.worker.id,
            workerName: DEMO_USERS.worker.name,
            workNotes: payload.workNotes,
            aiComparison,
          },
        ],
      };
      demoComplaints[idx] = updated;
      return updated;
    }
    return request<Complaint>(`/api/complaints/${id}/repair`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getDepartments(): Promise<Department[]> {
    if (IS_DEMO_MODE) return DEMO_DEPARTMENTS;
    return request<Department[]>("/api/departments");
  },

  async getDuplicates(): Promise<DuplicateCandidate[]> {
    if (IS_DEMO_MODE) return demoDuplicates;
    return request<DuplicateCandidate[]>("/api/duplicates");
  },

  async resolveDuplicate(
    id: string,
    action: "approved" | "rejected" | "deferred"
  ): Promise<DuplicateCandidate> {
    if (IS_DEMO_MODE) {
      const idx = demoDuplicates.findIndex((d) => d.id === id);
      if (idx === -1) throw new Error("Duplicate candidate not found");
      demoDuplicates[idx] = { ...demoDuplicates[idx], status: action };
      return demoDuplicates[idx];
    }
    return request<DuplicateCandidate>(`/api/duplicates/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ action }),
    });
  },

  async getNotifications(): Promise<NotificationItem[]> {
    if (IS_DEMO_MODE) return [...demoNotifications];
    return request<NotificationItem[]>("/api/notifications");
  },

  async markNotificationRead(id: string): Promise<void> {
    if (IS_DEMO_MODE) {
      demoNotifications = demoNotifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      );
      return;
    }
    await request(`/api/notifications/${id}/read`, { method: "PATCH" });
  },

  async markAllNotificationsRead(): Promise<void> {
    if (IS_DEMO_MODE) {
      demoNotifications = demoNotifications.map((n) => ({
        ...n,
        isRead: true,
      }));
      return;
    }
    await request("/api/notifications/read-all", { method: "PATCH" });
  },

  getDemoUser(role: "citizen" | "admin" | "worker"): UserProfile {
    return DEMO_USERS[role];
  },
};
