import { AppError } from "../utils/AppError.js";

export function securityHeaders(_req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
}

const requestLog = new Map();

export function simpleRateLimit({ windowMs = 60000, max = 120 } = {}) {
  return (req, _res, next) => {
    const key = req.ip || "unknown";
    const now = Date.now();
    const history = (requestLog.get(key) || []).filter((time) => now - time < windowMs);

    if (history.length >= max) {
      return next(new AppError("Too many requests. Please try again shortly.", 429));
    }

    history.push(now);
    requestLog.set(key, history);
    next();
  };
}
