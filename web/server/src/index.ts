import cors from "cors";
import dotenv from "dotenv";
import express, { type NextFunction, type Request, type Response } from "express";
import helmet from "helmet";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { apiLimiter } from "./middleware/rateLimit.js";
import { aiRouter } from "./routes/aiRoutes.js";

dotenv.config({ path: path.resolve(process.cwd(), "..", ".env") });
dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || "8080");

app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "https://apis.google.com"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "blob:", "https://lh3.googleusercontent.com"],
        connectSrc: [
          "'self'",
          "https://*.googleapis.com",
          "https://*.firebaseio.com",
          "https://*.firebaseapp.com",
          "https://identitytoolkit.googleapis.com",
          "https://securetoken.googleapis.com",
          "https://firestore.googleapis.com",
          "https://firebasestorage.googleapis.com"
        ],
        frameSrc: ["'self'", "https://*.firebaseapp.com", "https://accounts.google.com"],
        workerSrc: ["'self'"],
        objectSrc: ["'none'"]
      }
    },
    crossOriginEmbedderPolicy: false
  })
);

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:5173,http://localhost:8080")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    credentials: true
  })
);

app.use(express.json({ limit: "25mb" }));
app.use("/api", apiLimiter);

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "nyaya-ai-server",
    version: "1.0.0",
    aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    authRequired: (process.env.REQUIRE_AUTH_FOR_AI ?? "true").toLowerCase() !== "false",
    timestamp: new Date().toISOString()
  });
});

app.use("/api/ai", aiRouter);

// Serve built React PWA client in production / Cloud Run
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, "..", "..", "client", "dist");

if (fs.existsSync(clientDist)) {
  app.use(
    express.static(clientDist, {
      maxAge: "1h",
      setHeaders: (res, filePath) => {
        if (filePath.endsWith("sw.js") || filePath.endsWith("index.html")) {
          res.setHeader("Cache-Control", "no-cache");
        }
      }
    })
  );

  app.get(/^\/(?!api\/).*/, (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

// Safe error handler (never expose internal stack traces)
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err.message.includes("File too large")) {
    res.status(413).json({ error: "Uploaded file exceeds the 10 MB limit." });
    return;
  }
  console.error("[server]", err.message);
  res.status(500).json({ error: "An unexpected server error occurred. Please try again." });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`NYAYA AI server listening on http://0.0.0.0:${PORT}`);
});
