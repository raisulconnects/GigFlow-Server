import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { toPublicUser, toSafeUser, type PublicUser, type SafeUser } from "../../utils/serialize-user";
import { forbidden, notFound, conflict } from "../../utils/app-error";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";
import type { AuthUser } from "../../types/auth";
import type { UpdateProfileInput } from "../../schemas/user.schema";
import type { PaginatedResult } from "../../types/pagination";

export interface ListUsersOptions {
  page?: unknown;
  limit?: unknown;
  search?: string;
  role?: "CLIENT" | "SELLER" | "ADMIN";
  includeDeleted?: boolean;
}

export async function listUsers(
  options: ListUsersOptions,
): Promise<PaginatedResult<SafeUser>> {
  const { page, limit, skip, take } = parsePagination(options);

  const where: Prisma.UserWhereInput = {
    isDeleted: options.includeDeleted ? undefined : false,
  };
  if (options.role) {
    where.role = options.role;
  }
  if (options.search) {
    where.OR = [
      { name: { contains: options.search, mode: "insensitive" } },
      { email: { contains: options.search, mode: "insensitive" } },
    ];
  }

  const [items, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items: items.map(toSafeUser),
    meta: buildPaginationMeta(total, page, limit),
  };
}

export async function getUserById(
  id: string,
  requester?: AuthUser,
): Promise<SafeUser | PublicUser> {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.isDeleted) {
    throw notFound("User not found.");
  }

  const isSelf = requester?.id === user.id;
  const isAdmin = requester?.role === "ADMIN";
  if (isSelf || isAdmin) {
    return toSafeUser(user);
  }
  return toPublicUser(user);
}

export async function updateUser(
  id: string,
  data: UpdateProfileInput,
  requester: AuthUser,
): Promise<SafeUser> {
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target || target.isDeleted) {
    throw notFound("User not found.");
  }

  const isSelf = requester.id === target.id;
  const isAdmin = requester.role === "ADMIN";
  if (!isSelf && !isAdmin) {
    throw forbidden("You can only update your own profile.");
  }

  const updateData: Prisma.UserUpdateInput = {};
  if (data.name !== undefined) {
    updateData.name = data.name.trim();
  }
  if (data.bio !== undefined) {
    updateData.bio = data.bio;
  }
  if (data.avatarUrl !== undefined) {
    updateData.avatarUrl = data.avatarUrl;
  }
  if (data.email !== undefined) {
    const email = data.email.trim().toLowerCase();
    if (email !== target.email) {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        throw conflict("An account with this email already exists.");
      }
    }
    updateData.email = email;
  }
  if (data.role !== undefined) {
    if (!isAdmin) {
      throw forbidden("Only administrators can change user roles.");
    }
    updateData.role = data.role;
  }

  const updated = await prisma.user.update({
    where: { id },
    data: updateData,
  });
  return toSafeUser(updated);
}

export async function softDeleteUser(
  id: string,
  requester: AuthUser,
): Promise<{ id: string }> {
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target || target.isDeleted) {
    throw notFound("User not found.");
  }

  const isSelf = requester.id === target.id;
  const isAdmin = requester.role === "ADMIN";
  if (!isSelf && !isAdmin) {
    throw forbidden("You can only delete your own account.");
  }
  if (target.role === "ADMIN" && !isAdmin) {
    throw forbidden("Only administrators can delete admin accounts.");
  }

  await prisma.$transaction([
    prisma.refreshToken.updateMany({
      where: { userId: id, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
    prisma.user.update({ where: { id }, data: { isDeleted: true } }),
  ]);

  return { id };
}
