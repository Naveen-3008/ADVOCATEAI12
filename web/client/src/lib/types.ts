export type NyayaLanguageCode =
  | "EN"
  | "TA"
  | "TA_EN"
  | "HI"
  | "TE"
  | "KN"
  | "ML"
  | "BN"
  | "MR"
  | "GU"
  | "PA"
  | "OR"
  | "UR";

export type ResponseMode = "QUICK_ANSWER" | "LEGAL_RESEARCH";
export type ThemePreference = "light" | "dark" | "system";
export type MatterStatus = "OPEN" | "IN_REVIEW" | "RESOLVED" | "CLOSED";
export type CourtLevel = "DISTRICT" | "HIGH_COURT" | "SUPREME_COURT" | "TRIBUNAL";

export interface GroundedSource {
  title: string;
  url: string;
  domain: string;
}

export interface EmergencyAlertInfo {
  title: string;
  message: string;
  helplines: Array<{ number: string; label: string }>;
}

export interface UserProfile {
  userId: string;
  displayName: string;
  email?: string;
  preferredLanguage: NyayaLanguageCode;
  jurisdictionState: string;
  hearingRemindersEnabled: boolean;
  caseStatusAlertsEnabled: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  topic: string;
  languageCode: NyayaLanguageCode;
  summary?: string;
  messageCount: number;
  lastMessagePreview?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatMessage {
  id: string;
  userId: string;
  role: "user" | "model";
  text: string;
  languageCode: NyayaLanguageCode;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LegalMatter {
  id: string;
  userId: string;
  title: string;
  category: string;
  jurisdiction: string;
  status: MatterStatus;
  description: string;
  parties?: string;
  applicableLaws?: string;
  strengths?: string;
  weaknesses?: string;
  nextSteps?: string;
  personalNotes?: string;
  timelineEntries: string[];
  evidenceChecklist: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TrackedCase {
  id: string;
  userId: string;
  cnrNumber?: string;
  caseNumber: string;
  caseTitle: string;
  courtName: string;
  courtLevel: CourtLevel;
  caseType?: string;
  petitioner?: string;
  respondent?: string;
  advocateName?: string;
  filingDate?: string;
  nextHearingDate?: string;
  currentStatus: string;
  currentStage?: string;
  officialSourceUrl: string;
  verificationNote?: string;
  lastVerifiedAtText?: string;
  availableOrdersSummary?: string;
  timelineLogs: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LegalDocumentRecord {
  id: string;
  userId: string;
  title: string;
  kind: "ANALYSIS" | "DRAFT";
  documentType: string;
  sourceFileName?: string;
  extractedOrDraftText: string;
  summary?: string;
  identifiedSections?: string;
  risksAndDeadlines?: string;
  questionsForAdvocate?: string;
  draftVerifiedDisclaimer: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LegalReminder {
  id: string;
  userId: string;
  title: string;
  notes?: string;
  dueDateText: string;
  sourceType: "USER_REMINDER" | "CASE_UPDATE";
  linkedCaseId?: string;
  completed: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LegalBookmark {
  id: string;
  userId: string;
  bookmarkType: "JUDGMENT" | "SECTION";
  title: string;
  subtitle?: string;
  citationOrAct: string;
  summary: string;
  officialUrl: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ImageAttachment {
  name: string;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  base64Data: string;
  previewUrl: string;
  sizeBytes: number;
}

export interface DocAttachment {
  name: string;
  extractedText: string;
  sizeBytes: number;
  truncated?: boolean;
}
