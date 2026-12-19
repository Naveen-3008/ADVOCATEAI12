import mammoth from "mammoth";
import pdfParse from "pdf-parse";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_DOC_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "image/jpeg",
  "image/png",
  "image/webp"
]);

export interface ParsedFileResult {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  kind: "document" | "image";
  extractedText?: string;
  truncated?: boolean;
  base64Data?: string;
}

function hasPdfMagic(buf: Buffer): boolean {
  return buf.length >= 4 && buf.subarray(0, 4).toString("ascii") === "%PDF";
}

function hasZipMagic(buf: Buffer): boolean {
  return buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b;
}

function hasImageMagic(buf: Buffer, mimeType: string): boolean {
  if (mimeType === "image/jpeg") return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mimeType === "image/png") {
    return buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mimeType === "image/webp") {
    return (
      buf.length >= 12 &&
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export async function parseUploadedFile(file: Express.Multer.File): Promise<ParsedFileResult> {
  const safeName = file.originalname.replace(/[^a-zA-Z0-9._\- ]/g, "_").slice(0, 120) || "document";
  const mimeType = file.mimetype;

  if (!ALLOWED_DOC_MIME_TYPES.has(mimeType)) {
    throw new Error("Unsupported file format. Please upload PDF, DOCX, TXT, JPG, PNG, or WEBP.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("File is too large. Maximum allowed size is 10 MB.");
  }

  if (mimeType.startsWith("image/")) {
    if (!hasImageMagic(file.buffer, mimeType)) {
      throw new Error("File contents do not match the declared image format.");
    }
    return {
      fileName: safeName,
      mimeType,
      sizeBytes: file.size,
      kind: "image",
      base64Data: file.buffer.toString("base64")
    };
  }

  let text = "";
  if (mimeType === "application/pdf") {
    if (!hasPdfMagic(file.buffer)) {
      throw new Error("File contents do not match a valid PDF document.");
    }
    const parsed = await pdfParse(file.buffer);
    text = parsed.text || "";
  } else if (mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    if (!hasZipMagic(file.buffer)) {
      throw new Error("File contents do not match a valid DOCX document.");
    }
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    text = result.value || "";
  } else {
    text = file.buffer.toString("utf8");
  }

  const normalized = text.replace(/\u0000/g, "").trim();
  const maxChars = 30000;
  return {
    fileName: safeName,
    mimeType,
    sizeBytes: file.size,
    kind: "document",
    extractedText: normalized.slice(0, maxChars),
    truncated: normalized.length > maxChars
  };
}
