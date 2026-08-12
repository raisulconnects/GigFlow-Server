import bcrypt from "bcryptjs";
import type { User } from "../../generated/prisma/client";
import { env } from "../../config/env";
import { prisma } from "../../lib/prisma";
import { signAccessToken } from "../../lib/jwt";
import { generateRefreshToken, hashRefreshToken } from "../../lib/refresh-token";
import { toSafeUser, type SafeUser } from "../../utils/serialize-user";
import { conflict, unauthorized } from "../../utils/app-error";
import type { LoginInput, RegisterInput } from "../../schemas/auth.schema";

const BCRYPT_SALT_ROUNDS = 12;

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult {
  user: SafeUser;
  accessToken: string;
  refreshToken: string;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function createRefreshTokenRecord(userId: string): Promise<string> {
  const refreshToken = generateRefreshToken();
  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: hashRefreshToken(refreshToken),
      expiresAt: new Date(Date.now() + env.REFRESH_COOKIE_MAX_AGE * 1000),
    },
  });
  return refreshToken;
}

async function issueTokenPair(user: User): Promise<AuthTokens> {
  const accessToken = signAccessToken(user.id, user.role);
  const refreshToken = await createRefreshTokenRecord(user.id);
  return { accessToken, refreshToken };
}

async function rotateRefreshToken(
  oldRecordId: string,
  user: User,
): Promise<string> {
  const newToken = generateRefreshToken();
  const newRecord = await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashRefreshToken(newToken),
      expiresAt: new Date(Date.now() + env.REFRESH_COOKIE_MAX_AGE * 1000),
    },
  });
  await prisma.refreshToken.update({
    where: { id: oldRecordId },
    data: { revokedAt: new Date(), replacedByTokenId: newRecord.id },
  });
  return newToken;
}

export async function register(input: RegisterInput): Promise<AuthResult> {
  const email = normalizeEmail(input.email);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw conflict("An account with this email already exists.");
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
  const user = await prisma.user.create({
    data: {
      name: input.name.trim(),
      email,
      passwordHash,
      role: input.role,
    },
  });

  const tokens = await issueTokenPair(user);
  return { user: toSafeUser(user), ...tokens };
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const email = normalizeEmail(input.email);

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.isDeleted) {
    throw unauthorized("Invalid email or password.");
  }

  const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);
  if (!passwordMatches) {
    throw unauthorized("Invalid email or password.");
  }

  const tokens = await issueTokenPair(user);
  return { user: toSafeUser(user), ...tokens };
}

export async function refresh(refreshToken: string): Promise<AuthResult> {
  const record = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashRefreshToken(refreshToken) },
    include: { user: true },
  });

  if (!record || record.revokedAt) {
    throw unauthorized("Invalid or revoked refresh token.");
  }
  if (record.expiresAt < new Date()) {
    throw unauthorized("Refresh token has expired.");
  }
  if (record.user.isDeleted) {
    throw unauthorized("Invalid refresh token.");
  }

  const user = record.user;
  const newRefreshToken = await rotateRefreshToken(record.id, user);
  const accessToken = signAccessToken(user.id, user.role);
  return { user: toSafeUser(user), accessToken, refreshToken: newRefreshToken };
}

export async function logout(refreshToken: string | undefined): Promise<void> {
  if (!refreshToken) return;
  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashRefreshToken(refreshToken), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function getCurrentUser(userId: string): Promise<SafeUser> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.isDeleted) {
    throw unauthorized("User no longer exists.");
  }
  return toSafeUser(user);
}
