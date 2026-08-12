import type { Request, Response } from "express";
import { env } from "../config/env";

export function setRefreshTokenCookie(res: Response, token: string): void {
  res.cookie(env.REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.REFRESH_COOKIE_SECURE,
    sameSite: env.REFRESH_COOKIE_SAMESITE,
    maxAge: env.REFRESH_COOKIE_MAX_AGE * 1000,
    path: "/",
  });
}

export function clearRefreshTokenCookie(res: Response): void {
  res.clearCookie(env.REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.REFRESH_COOKIE_SECURE,
    sameSite: env.REFRESH_COOKIE_SAMESITE,
    path: "/",
  });
}

export function readRefreshTokenFromCookie(req: Request): string | undefined {
  return req.cookies?.[env.REFRESH_COOKIE_NAME];
}
