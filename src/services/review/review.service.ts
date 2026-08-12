import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { badRequest, conflict, forbidden, notFound } from "../../utils/app-error";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";
import type { PaginatedResult } from "../../types/pagination";
import type { AuthUser } from "../../types/auth";
import type {
  CreateReviewInput,
  UpdateReviewInput,
} from "../../schemas/review.schema";

const reviewInclude = {
  client: { select: { id: true, name: true, avatarUrl: true } },
  service: { select: { id: true, title: true, slug: true } },
  order: { select: { id: true, status: true } },
} satisfies Prisma.ReviewInclude;

export type ReviewWithRelations = Prisma.ReviewGetPayload<{
  include: typeof reviewInclude;
}>;

export interface ListReviewsOptions {
  page?: unknown;
  limit?: unknown;
  serviceId?: string;
  clientId?: string;
  includeDeleted?: boolean;
}

export async function createReview(
  clientId: string,
  input: CreateReviewInput,
): Promise<ReviewWithRelations> {
  const order = await prisma.order.findUnique({
    where: { id: input.orderId },
    include: { items: true },
  });
  if (!order || order.isDeleted) {
    throw notFound("Order not found.");
  }
  if (order.clientId !== clientId) {
    throw forbidden("You can only review your own orders.");
  }
  if (order.status !== "COMPLETED") {
    throw badRequest("Only completed orders can be reviewed.");
  }

  const isServiceInOrder = order.items.some(
    (item) => item.serviceId === input.serviceId,
  );
  if (!isServiceInOrder) {
    throw badRequest("The service is not part of this order.");
  }

  const existing = await prisma.review.findUnique({
    where: { clientId_orderId: { clientId, orderId: order.id } },
  });
  if (existing) {
    if (existing.isDeleted) {
      return prisma.review.update({
        where: { id: existing.id },
        data: { isDeleted: false, rating: input.rating, comment: input.comment ?? null },
        include: reviewInclude,
      });
    }
    throw conflict("You have already reviewed this order.");
  }

  return prisma.review.create({
    data: {
      clientId,
      serviceId: input.serviceId,
      orderId: order.id,
      rating: input.rating,
      comment: input.comment ?? null,
    },
    include: reviewInclude,
  });
}

export async function listReviews(
  options: ListReviewsOptions,
  requester?: AuthUser,
): Promise<PaginatedResult<ReviewWithRelations>> {
  const { page, limit, skip, take } = parsePagination(options);

  const where: Prisma.ReviewWhereInput = {
    isDeleted: options.includeDeleted && requester?.role === "ADMIN" ? undefined : false,
  };
  if (options.serviceId) {
    where.serviceId = options.serviceId;
  }
  if (options.clientId) {
    where.clientId = options.clientId;
  }

  const [items, total] = await prisma.$transaction([
    prisma.review.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: reviewInclude,
    }),
    prisma.review.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
}

export async function getReviewById(id: string): Promise<ReviewWithRelations> {
  const review = await prisma.review.findUnique({
    where: { id },
    include: reviewInclude,
  });
  if (!review || review.isDeleted) {
    throw notFound("Review not found.");
  }
  return review;
}

export async function updateReview(
  id: string,
  data: UpdateReviewInput,
  requester: AuthUser,
): Promise<ReviewWithRelations> {
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review || review.isDeleted) {
    throw notFound("Review not found.");
  }

  const isOwner = review.clientId === requester.id;
  const isAdmin = requester.role === "ADMIN";
  if (!isOwner && !isAdmin) {
    throw forbidden("You can only update your own reviews.");
  }

  const updateData: Prisma.ReviewUpdateInput = {};
  if (data.rating !== undefined) {
    updateData.rating = data.rating;
  }
  if (data.comment !== undefined) {
    updateData.comment = data.comment;
  }

  return prisma.review.update({
    where: { id },
    data: updateData,
    include: reviewInclude,
  });
}

export async function softDeleteReview(
  id: string,
  requester: AuthUser,
): Promise<{ id: string }> {
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review || review.isDeleted) {
    throw notFound("Review not found.");
  }

  const isOwner = review.clientId === requester.id;
  const isAdmin = requester.role === "ADMIN";
  if (!isOwner && !isAdmin) {
    throw forbidden("You can only delete your own reviews.");
  }

  await prisma.review.update({ where: { id }, data: { isDeleted: true } });
  return { id };
}
