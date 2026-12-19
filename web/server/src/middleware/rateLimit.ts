import rateLimit from "express-rate-limit";

const aiMax = Number(process.env.AI_RATE_LIMIT_MAX || "30");
const apiMax = Number(process.env.API_RATE_LIMIT_MAX || "120");

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number.isFinite(apiMax) && apiMax > 0 ? apiMax : 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please wait a moment and try again." }
});

export const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number.isFinite(aiMax) && aiMax > 0 ? aiMax : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "AI request limit reached for this window. Please try again in a few minutes." }
});
