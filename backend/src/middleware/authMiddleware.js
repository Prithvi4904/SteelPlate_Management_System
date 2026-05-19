import { User } from "../models/index.js";
import { verifyAuthToken } from "../services/tokenService.js";

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: "Authentication token is required." });
    }

    const payload = verifyAuthToken(token);
    const user = await User.findByPk(payload.sub, { raw: true });

    if (!user) {
      return res.status(401).json({ message: "User session is no longer valid." });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token." });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You are not allowed to access this resource." });
    }

    next();
  };
}
