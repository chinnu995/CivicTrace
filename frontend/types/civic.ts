export type UserRole = "citizen" | "admin" | "worker";

export type IssueCategory =
  | "Pothole"
  | "Road crack"
  | "Damaged road"
  | "Garbage accumulation"
  | "Broken streetlight"
  | "Damaged drainage"
  | "Water leakage"
  | "Public infrastructure damage"
  | "Other";

export type ComplaintStatus =
  | "Submitted"
  | "Under Review"
  | "Approved"
  | "Assigned"
  | "In Progress"
  | "Awaiting Verification"
  | "Resolved"
  | "Reopened"
  | "Rejected"
  | "Merged";

export type PriorityLevel = "Critical" | "High" | "Medium" | "Low";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  departmentId?: string;
  departmentName?: string;
  avatarUrl?: string;
  phone?: string;
  joinedAt: string;
}

export interface PriorityBreakdown {
  overallScore: number; // 0-100
  level: PriorityLevel;
  overrideLevel?: PriorityLevel;
  overrideReason?: string;
  lastCalculatedAt: string;
  reasons: string[];
  components: {
    damageSeverity: number; // 0-100 (weight 40%)
    publicSafetyRisk: number; // 0-100 (weight 30%)
    repeatReports: number; // 0-100 (weight 20%)
    waitingTime: number; // 0-100 (weight 10%)
  };
}

export interface AIAnalysisResult {
  detectedCategory: IssueCategory;
  confidence: number; // 0-100
  severityEstimate: "Low" | "Moderate" | "High" | "Severe";
  safetyRiskEstimate: "Low" | "Moderate" | "High" | "Critical";
  observations: string[];
  limitations: string[];
  requiresHumanReview: boolean;
  analyzedAt: string;
  status: "success" | "failed" | "unavailable";
  errorMessage?: string;
}

export interface RepairComparisonAI {
  assessment:
    | "Visible Improvement"
    | "Partial Improvement"
    | "No Clear Improvement"
    | "Suspicious Evidence"
    | "Unable to Determine";
  sceneConsistency: "High" | "Moderate" | "Low";
  confidence: number;
  beforeObservations: string[];
  afterObservations: string[];
  warnings: string[];
  limitations: string[];
  humanReviewRequired: boolean;
  analyzedAt: string;
  status: "success" | "failed" | "unavailable";
}

export interface TimelineEvent {
  id: string;
  caseId: string;
  eventType:
    | "complaint_submitted"
    | "ai_analysis_completed"
    | "reviewer_approved"
    | "duplicate_matched"
    | "priority_calculated"
    | "department_assigned"
    | "worker_assigned"
    | "work_started"
    | "repair_uploaded"
    | "ai_comparison_completed"
    | "citizen_verified"
    | "complaint_reopened"
    | "complaint_rejected";
  title: string;
  description: string;
  actorName: string;
  actorRole: UserRole | "system" | "ai";
  timestamp: string;
  statusFrom?: ComplaintStatus;
  statusTo?: ComplaintStatus;
  reason?: string;
}

export interface RepairEvidence {
  id: string;
  attemptNumber: number;
  beforeImageUrl: string;
  afterImageUrl: string;
  submittedAt: string;
  workerId: string;
  workerName: string;
  workNotes: string;
  aiComparison?: RepairComparisonAI;
}

export interface Complaint {
  id: string;
  caseNumber: string;
  title: string;
  description: string;
  category: IssueCategory;
  status: ComplaintStatus;
  priority: PriorityLevel;
  priorityBreakdown: PriorityBreakdown;
  location: {
    lat: number;
    lng: number;
    address: string;
    ward?: string;
    accuracyMeters?: number;
  };
  imageUrl: string;
  citizenId: string;
  citizenName: string;
  supportingReportsCount: number;
  departmentId?: string;
  departmentName?: string;
  assignedWorkerId?: string;
  assignedWorkerName?: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  aiAnalysis: AIAnalysisResult;
  repairEvidence?: RepairEvidence[];
  timeline: TimelineEvent[];
  mergedIntoCaseId?: string;
}

export interface DuplicateCandidate {
  id: string;
  canonicalCase: Complaint;
  duplicateCase: Complaint;
  distanceMeters: number;
  imageSimilarity: number; // 0-100
  categoryMatch: boolean;
  overallSimilarityScore: number; // 0-100
  status: "pending" | "approved" | "rejected" | "deferred";
  detectedAt: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  activeWorkers: number;
  assignedCases: number;
  pendingCases: number;
  resolvedCases: number;
  overdueCases: number;
  resolutionRate: number;
  avgResolutionHours: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type:
    | "status_change"
    | "assignment"
    | "duplicate"
    | "repair_submitted"
    | "verification_requested"
    | "reopened"
    | "overdue";
  caseId?: string;
  caseNumber?: string;
  isRead: boolean;
  createdAt: string;
}

export interface PublicStats {
  totalReported: number;
  casesResolved: number;
  activeIssues: number;
  citizenVerifiedResolutions: number;
  publicResolutionRate: number;
}
