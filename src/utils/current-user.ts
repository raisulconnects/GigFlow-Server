import type { Request } from "express";
import type { AuthUser } from "../types/auth";
import { unauthorized } from "./app-error";

export function requireCurrentUser(req: Request): AuthUser {
  if (!req.user) {
    throw unauthorized("Authentication required.");
  }
  return req.user;
}
