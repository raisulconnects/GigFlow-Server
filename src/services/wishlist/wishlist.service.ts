import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { badRequest, conflict, forbidden, notFound } from "../../utils/app-error";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";
import type { PaginatedResult } from "../../types/pagination";
import type { AuthUser } from "../../types/auth";

const wishlistInclude = {
  service: {
    include: {
      seller: { select: { id: true, name: true, avatarUrl: true } },
      category: { select: { id: true, name: true, slug: true } },
    },
  },
} satisfies Prisma.WishlistItemInclude;

export type WishlistItemWithRelations = Prisma.WishlistItemGetPayload<{
  include: typeof wishlistInclude;
}>;

export async function addWishlistItem(
  userId: string,
  serviceId: string,
): Promise<WishlistItemWithRelations> {
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service || service.isDeleted || service.status !== "PUBLISHED") {
    throw badRequest("This service is not available to be added to the wishlist.");
  }

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_serviceId: { userId, serviceId } },
  });
  if (existing) {
    if (existing.isDeleted) {
      return prisma.wishlistItem.update({
        where: { id: existing.id },
        data: { isDeleted: false },
        include: wishlistInclude,
      });
    }
    throw conflict("This service is already in your wishlist.");
  }

  return prisma.wishlistItem.create({
    data: { userId, serviceId },
    include: wishlistInclude,
  });
}

export async function listWishlistItems(
  userId: string,
  options: { page?: unknown; limit?: unknown },
): Promise<PaginatedResult<WishlistItemWithRelations>> {
  const { page, limit, skip, take } = parsePagination(options);

  const where: Prisma.WishlistItemWhereInput = {
    userId,
    isDeleted: false,
  };

  const [items, total] = await prisma.$transaction([
    prisma.wishlistItem.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: wishlistInclude,
    }),
    prisma.wishlistItem.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
}

export async function getWishlistItemById(
  id: string,
  userId: string,
): Promise<WishlistItemWithRelations> {
  const item = await prisma.wishlistItem.findUnique({
    where: { id },
    include: wishlistInclude,
  });
  if (!item || item.isDeleted || item.userId !== userId) {
    throw notFound("Wishlist item not found.");
  }
  return item;
}

export async function removeWishlistItem(
  id: string,
  requester: AuthUser,
): Promise<{ id: string }> {
  const item = await prisma.wishlistItem.findUnique({ where: { id } });
  if (!item || item.isDeleted) {
    throw notFound("Wishlist item not found.");
  }
  if (item.userId !== requester.id && requester.role !== "ADMIN") {
    throw forbidden("You cannot remove this wishlist item.");
  }

  await prisma.wishlistItem.update({ where: { id }, data: { isDeleted: true } });
  return { id };
}
