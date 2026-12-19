import { auth } from "./firebase";
import type { EmergencyAlertInfo, GroundedSource, NyayaLanguageCode, ResponseMode } from "./types";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {};
  if (auth?.currentUser) {
    const token = await auth.currentUser.getIdToken();
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const authHeaders = await getAuthHeaders();
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders
    },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data?.error === "string" ? data.error : `Request failed (${res.status})`);
  }
  return data as T;
}

export async function extractUploadedFile(file: File): Promise<{
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  kind: "document" | "image";
  extractedText?: string;
  truncated?: boolean;
  base64Data?: string;
}> {
  const authHeaders = await getAuthHeaders();
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_BASE}/api/ai/documents/extract`, {
    method: "POST",
    headers: authHeaders,
    body: form
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data?.error === "string" ? data.error : "Could not process uploaded file.");
  }
  return data;
}

export interface StreamChatPayload {
  history: Array<{ role: "user" | "model"; text: string }>;
  summary?: string;
  userPrompt: string;
  attachedImages?: Array<{ mimeType: "image/jpeg" | "image/png" | "image/webp"; base64Data: string }>;
  attachedDocText?: string;
  language: NyayaLanguageCode;
  jurisdiction: string;
  responseMode: ResponseMode;
}

export interface StreamChatEvent {
  type: "stage" | "meta" | "delta" | "done" | "error";
  stage?: string;
  text?: string;
  modelUsed?: string;
  responseModeUsed?: ResponseMode;
  sources?: GroundedSource[];
  emergencyAlert?: EmergencyAlertInfo | null;
  verificationStatus?: string;
  metrics?: {
    ragRetrievalMs: number;
    timeToFirstTokenMs: number;
    totalLatencyMs: number;
  };
  error?: string;
}

export async function streamChat(
  payload: StreamChatPayload,
  onEvent: (ev: StreamChatEvent) => void,
  signal?: AbortSignal
): Promise<void> {
  const authHeaders = await getAuthHeaders();
  const res = await fetch(`${API_BASE}/api/ai/chat/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders
    },
    body: JSON.stringify(payload),
    signal
  });

  if (!res.ok || !res.body) {
    const data = await res.json().catch(() => ({}));
    throw new Error(typeof data?.error === "string" ? data.error : `Chat request failed (${res.status})`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";
    for (const part of parts) {
      const line = part.trim();
      if (!line.startsWith("data:")) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr) continue;
      try {
        onEvent(JSON.parse(jsonStr) as StreamChatEvent);
      } catch {
        // skip malformed chunk
      }
    }
  }
}

export const aiApi = {
  health: async () => {
    const res = await fetch(`${API_BASE}/api/health`);
    return res.json() as Promise<{ status: string; aiConfigured: boolean; authRequired: boolean }>;
  },
  findSections: (body: {
    incidentDescription: string;
    incidentDateNote: string;
    jurisdiction: string;
    language: NyayaLanguageCode;
  }) => postJson<Record<string, unknown>>("/api/ai/sections", body),
  compareIpcBns: (body: { query: string; language: NyayaLanguageCode }) =>
    postJson<Record<string, unknown>>("/api/ai/ipc-bns", body),
  researchJudgments: (body: { query: string; courtFilter: string; language: NyayaLanguageCode }) =>
    postJson<Record<string, unknown>>("/api/ai/judgments", body),
  analyzeDocument: (body: {
    documentText?: string;
    images?: Array<{ mimeType: "image/jpeg" | "image/png" | "image/webp"; base64Data: string }>;
    documentHint: string;
    language: NyayaLanguageCode;
    jurisdiction: string;
  }) => postJson<Record<string, unknown>>("/api/ai/documents/analyze", body),
  generateDraft: (body: {
    documentType: string;
    purposeAndFacts: string;
    jurisdiction: string;
    language: NyayaLanguageCode;
  }) => postJson<Record<string, unknown>>("/api/ai/draft", body),
  analyzeCase: (body: { disputeFacts: string; jurisdiction: string; language: NyayaLanguageCode }) =>
    postJson<Record<string, unknown>>("/api/ai/case-intelligence", body),
  summarize: (body: {
    existingSummary?: string;
    messages: Array<{ role: "user" | "model"; text: string }>;
  }) => postJson<{ summary: string }>("/api/ai/summarize", body)
};
