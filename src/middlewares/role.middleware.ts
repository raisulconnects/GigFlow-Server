import type { RequestHandler } from "express";
import type { UserRole } from "../types/auth";
import { forbidden, unauthorized } from "../utils/app-error";

export function requireRole(...roles: UserRole[]): RequestHandler {
  return (req, _res, next) => {
    const user = req.user;
    if (!user) {
      next(unauthorized("Authentication required."));
      return;
    }
    if (!roles.includes(user.role)) {
      next(forbidden("You do not have permission to perform this action."));
      return;
    }
    next();
  };
}
