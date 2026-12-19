import type { NextFunction, Request, Response } from "express";
import admin from "firebase-admin";

let initialized = false;
let initFailed = false;

function ensureFirebaseAdmin(): boolean {
  if (initialized) return true;
  if (initFailed) return false;

  try {
    const projectId = process.env.FIREBASE_PROJECT_ID || undefined;
    if (admin.apps.length === 0) {
      admin.initializeApp(projectId ? { projectId } : undefined);
    }
    initialized = true;
    return true;
  } catch (err) {
    initFailed = true;
    console.error("[auth] Firebase Admin initialization failed:", err instanceof Error ? err.message : "unknown");
    return false;
  }
}

export interface AuthenticatedRequest extends Request {
  user?: {
    uid: string;
    email?: string;
    name?: string;
  };
}

export async function verifyAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const requireAuth = (process.env.REQUIRE_AUTH_FOR_AI ?? "true").toLowerCase() !== "false";
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    if (!requireAuth) {
      req.user = { uid: "local-dev-user", email: "dev@localhost" };
      next();
      return;
    }
    res.status(401).json({
      error: "Authentication required. Please sign in with your NYAYA AI account to continue."
    });
    return;
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    res.status(401).json({ error: "Invalid authorization token." });
    return;
  }

  if (!ensureFirebaseAdmin()) {
    res.status(503).json({
      error: "Authentication verification service is not configured on this server."
    });
    return;
  }

  try {
    const decoded = await admin.auth().verifyIdToken(token, true);
    req.user = {
      uid: decoded.uid,
      email: decoded.email,
      name: typeof decoded.name === "string" ? decoded.name : undefined
    };
    next();
  } catch {
    res.status(401).json({
      error: "Your session has expired or is invalid. Please sign in again."
    });
  }
}
