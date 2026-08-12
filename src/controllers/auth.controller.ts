import type { Request, Response } from "express";
import { asyncHandler } from "../utils/async-handler";
import { successResponse } from "../utils/api-response";
import { unauthorized } from "../utils/app-error";
import { requireCurrentUser } from "../utils/current-user";
import {
  clearRefreshTokenCookie,
  readRefreshTokenFromCookie,
  setRefreshTokenCookie,
} from "../lib/cookie";
import {
  getCurrentUser as getCurrentUserFromService,
  login as loginService,
  logout as logoutService,
  refresh as refreshService,
  register as registerService,
} from "../services/auth/auth.service";

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken } = await registerService(req.body);
  setRefreshTokenCookie(res, refreshToken);
  res.status(201).json(
    successResponse("Account created successfully", { user, accessToken }),
  );
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken } = await loginService(req.body);
  setRefreshTokenCookie(res, refreshToken);
  res.status(200).json(
    successResponse("Logged in successfully", { user, accessToken }),
  );
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = readRefreshTokenFromCookie(req);
  if (!refreshToken) {
    throw unauthorized("Refresh token is missing.");
  }
  const {
    user,
    accessToken,
    refreshToken: newRefreshToken,
  } = await refreshService(refreshToken);
  setRefreshTokenCookie(res, newRefreshToken);
  res.status(200).json(
    successResponse("Token refreshed successfully", { user, accessToken }),
  );
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = readRefreshTokenFromCookie(req);
  await logoutService(refreshToken);
  clearRefreshTokenCookie(res);
  res.status(200).json(successResponse("Logged out successfully", null));
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = requireCurrentUser(req);
  const currentUser = await getCurrentUserFromService(user.id);
  res.status(200).json(successResponse("Current user retrieved successfully", currentUser));
});
