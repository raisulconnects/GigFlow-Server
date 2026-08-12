import type { RequestHandler } from "express";
import { verifyAccessToken } from "../lib/jwt";
import { unauthorized } from "../utils/app-error";

export const requireAuth: RequestHandler = (req, _res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      next(
        unauthorized(
          "Authentication required. Please provide a valid access token.",
        ),
      );
      return;
    }
    const token = header.slice("Bearer ".length).trim();
    if (!token) {
      next(unauthorized("Authentication required. Please provide a valid access token."));
      return;
    }
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    next(unauthorized("Invalid or expired access token."));
  }
};

export const optionalAuth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    next();
    return;
  }
  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    next();
    return;
  }
  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, role: payload.role };
  } catch {
    // Ignore invalid or expired tokens; the request continues as unauthenticated.
  }
  next();
};
