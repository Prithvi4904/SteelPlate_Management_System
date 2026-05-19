import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function createAuthToken(user) {
  return jwt.sign(
    {
      sub: user.id.toString(),
      role: user.role,
      employeeId: user.employeeId,
      visitorId: user.visitorId,
      username: user.username
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function verifyAuthToken(token) {
  return jwt.verify(token, env.jwtSecret);
}
