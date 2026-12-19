import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { verifyAuth } from "../middleware/auth.js";
import { aiLimiter } from "../middleware/rateLimit.js";
import {
  ALLOWED_DOC_MIME_TYPES,
  MAX_UPLOAD_BYTES,
  parseUploadedFile
} from "../services/documentParser.js";
import {
  analyzeCaseIntelligence,
  analyzeDocument,
  compareIpcToBns,
  findApplicableSections,
  generateLegalDraft,
  researchJudgments,
  streamChatTurn,
  summarizeConversation
} from "../services/geminiService.js";

const languageSchema = z.enum([
  "EN",
  "TA",
  "TA_EN",
  "HI",
  "TE",
  "KN",
  "ML",
  "BN",
  "MR",
  "GU",
  "PA",
  "OR",
  "UR"
]);

const imageInputSchema = z.object({
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  base64Data: z.string().min(16).max(14_000_000)
});

const chatStreamSchema = z.object({
  history: z
    .array(z.object({ role: z.enum(["user", "model"]), text: z.string().max(20000) }))
    .max(20)
    .default([]),
  summary: z.string().max(2500).optional(),
  userPrompt: z.string().min(1).max(8000),
  attachedImages: z.array(imageInputSchema).max(4).optional(),
  attachedDocText: z.string().max(30000).optional(),
  language: languageSchema.default("EN"),
  jurisdiction: z.string().min(2).max(80).default("Tamil Nadu"),
  responseMode: z.enum(["QUICK_ANSWER", "LEGAL_RESEARCH"]).default("QUICK_ANSWER")
});

const sectionFinderSchema = z.object({
  incidentDescription: z.string().min(5).max(8000),
  incidentDateNote: z.string().max(120).default("Date not specified"),
  jurisdiction: z.string().min(2).max(80).default("Tamil Nadu"),
  language: languageSchema.default("EN")
});

const ipcBnsSchema = z.object({
  query: z.string().min(2).max(500),
  language: languageSchema.default("EN")
});

const judgmentsSchema = z.object({
  query: z.string().min(3).max(800),
  courtFilter: z.string().max(120).default("All Courts"),
  language: languageSchema.default("EN")
});

const analyzeDocSchema = z.object({
  documentText: z.string().max(30000).optional(),
  images: z.array(imageInputSchema).max(4).optional(),
  documentHint: z.string().min(2).max(120).default("Legal Document"),
  language: languageSchema.default("EN"),
  jurisdiction: z.string().min(2).max(80).default("Tamil Nadu")
});

const draftSchema = z.object({
  documentType: z.string().min(2).max(120),
  purposeAndFacts: z.string().min(10).max(8000),
  jurisdiction: z.string().min(2).max(80).default("Tamil Nadu"),
  language: languageSchema.default("EN")
});

const caseIntelSchema = z.object({
  disputeFacts: z.string().min(10).max(10000),
  jurisdiction: z.string().min(2).max(80).default("Tamil Nadu"),
  language: languageSchema.default("EN")
});

const summarizeSchema = z.object({
  existingSummary: z.string().max(2500).optional(),
  messages: z.array(z.object({ role: z.enum(["user", "model"]), text: z.string().max(5000) })).max(16)
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_DOC_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file type. Allowed: PDF, DOCX, TXT, JPG, PNG, WEBP."));
    }
  }
});

export const aiRouter = Router();

aiRouter.use(verifyAuth);
aiRouter.use(aiLimiter);

aiRouter.post("/documents/extract", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "Please select a file to upload." });
      return;
    }
    const parsed = await parseUploadedFile(req.file);
    res.json(parsed);
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Could not read the uploaded file."
    });
  }
});

aiRouter.post("/chat/stream", async (req, res) => {
  const parsed = chatStreamSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid chat request.", details: parsed.error.flatten().fieldErrors });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  let closed = false;
  req.on("close", () => {
    closed = true;
  });

  const sendEvent = (payload: unknown) => {
    if (!closed && !res.writableEnded) {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  };

  try {
    await streamChatTurn(parsed.data, sendEvent);
  } catch (err) {
    sendEvent({
      type: "error",
      error: err instanceof Error ? err.message : "Unable to generate AI response right now."
    });
  } finally {
    if (!res.writableEnded) res.end();
  }
});

aiRouter.post("/summarize", async (req, res) => {
  const parsed = summarizeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid summarize request." });
    return;
  }
  try {
    const summary = await summarizeConversation(parsed.data.existingSummary, parsed.data.messages);
    res.json({ summary });
  } catch {
    res.status(502).json({ error: "Unable to summarize conversation." });
  }
});

aiRouter.post("/sections", async (req, res) => {
  const parsed = sectionFinderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please provide a clear description of the incident." });
    return;
  }
  try {
    const result = await findApplicableSections(parsed.data);
    res.json(result);
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : "Section analysis failed." });
  }
});

aiRouter.post("/ipc-bns", async (req, res) => {
  const parsed = ipcBnsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please enter an IPC or BNS section or topic." });
    return;
  }
  try {
    const result = await compareIpcToBns(parsed.data);
    res.json(result);
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : "IPC-BNS comparison failed." });
  }
});

aiRouter.post("/judgments", async (req, res) => {
  const parsed = judgmentsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please enter a legal issue or judgment search query." });
    return;
  }
  try {
    const result = await researchJudgments(parsed.data);
    res.json(result);
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : "Judgment research failed." });
  }
});

aiRouter.post("/documents/analyze", async (req, res) => {
  const parsed = analyzeDocSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please provide document text or images to analyze." });
    return;
  }
  if (!parsed.data.documentText?.trim() && (!parsed.data.images || parsed.data.images.length === 0)) {
    res.status(400).json({ error: "Please paste document text or attach a file/image." });
    return;
  }
  try {
    const result = await analyzeDocument(parsed.data);
    res.json(result);
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : "Document analysis failed." });
  }
});

aiRouter.post("/draft", async (req, res) => {
  const parsed = draftSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please enter the document type and facts for the draft." });
    return;
  }
  try {
    const result = await generateLegalDraft(parsed.data);
    res.json(result);
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : "Document drafting failed." });
  }
});

aiRouter.post("/case-intelligence", async (req, res) => {
  const parsed = caseIntelSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please describe your dispute facts for analysis." });
    return;
  }
  try {
    const result = await analyzeCaseIntelligence(parsed.data);
    res.json(result);
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : "Case analysis failed." });
  }
});
