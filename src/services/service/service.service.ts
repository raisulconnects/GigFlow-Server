import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { slugify } from "../../utils/slugify";
import {
  badRequest,
  conflict,
  forbidden,
  notFound,
} from "../../utils/app-error";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";
import type { PaginatedResult } from "../../types/pagination";
import type { AuthUser } from "../../types/auth";
import type {
  CreateServiceInput,
  UpdateServiceInput,
} from "../../schemas/service.schema";

const serviceInclude = {
  seller: {
    select: { id: true, name: true, avatarUrl: true },
  },
  category: {
    select: { id: true, name: true, slug: true },
  },
} satisfies Prisma.ServiceInclude;

export type ServiceWithRelations = Prisma.ServiceGetPayload<{
  include: typeof serviceInclude;
}>;

export interface ListServicesOptions {
  page?: unknown;
  limit?: unknown;
  search?: string;
  categoryId?: string;
  sellerId?: string;
  status?: "DRAFT" | "PUBLISHED" | "PAUSED";
  sortBy?: "createdAt" | "price" | "title" | "deliveryDays";
  sortOrder?: "asc" | "desc";
  minPrice?: number;
  maxPrice?: number;
  includeDeleted?: boolean;
}

async function assertActiveCategory(categoryId: string): Promise<void> {
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category || category.isDeleted) {
    throw badRequest("The selected category does not exist or is unavailable.");
  }
}

export async function createService(
  sellerId: string,
  input: CreateServiceInput,
): Promise<ServiceWithRelations> {
  await assertActiveCategory(input.categoryId);

  const slug = slugify(input.title);
  if (!slug) {
    throw badRequest("Could not generate a slug from the service title.");
  }

  const existingSlug = await prisma.service.findUnique({ where: { slug } });
  if (existingSlug) {
    throw conflict("A service with this title already exists.");
  }

  return prisma.service.create({
    data: {
      sellerId,
      categoryId: input.categoryId,
      title: input.title.trim(),
      slug,
      description: input.description.trim(),
      price: new Prisma.Decimal(input.price),
      deliveryDays: input.deliveryDays,
      status: input.status ?? "DRAFT",
    },
    include: serviceInclude,
  });
}

export async function listServices(
  options: ListServicesOptions,
  requester?: AuthUser,
): Promise<PaginatedResult<ServiceWithRelations>> {
  const { page, limit, skip, take } = parsePagination(options);
  const isAdmin = requester?.role === "ADMIN";
  const isSeller = requester?.role === "SELLER";

  const where: Prisma.ServiceWhereInput = {
    isDeleted: options.includeDeleted && isAdmin ? undefined : false,
  };

  if (options.categoryId) {
    where.categoryId = options.categoryId;
  }

  if (isAdmin) {
    if (options.sellerId) where.sellerId = options.sellerId;
    if (options.status) where.status = options.status;
  } else if (
    isSeller &&
    options.sellerId &&
    options.sellerId === requester?.id
  ) {
    where.sellerId = options.sellerId;
    if (options.status) where.status = options.status;
  } else {
    where.status = "PUBLISHED";
    if (options.sellerId) where.sellerId = options.sellerId;
  }

  if (options.search) {
    where.OR = [
      { title: { contains: options.search, mode: "insensitive" } },
      { description: { contains: options.search, mode: "insensitive" } },
    ];
  }

  if (options.minPrice !== undefined || options.maxPrice !== undefined) {
    where.price = {};
    if (options.minPrice !== undefined) {
      where.price.gte = new Prisma.Decimal(options.minPrice);
    }
    if (options.maxPrice !== undefined) {
      where.price.lte = new Prisma.Decimal(options.maxPrice);
    }
  }

  const sortField = options.sortBy ?? "createdAt";
  const sortOrder = options.sortOrder === "asc" ? "asc" : "desc";
  const orderBy = {
    [sortField]: sortOrder,
  } as Prisma.ServiceOrderByWithRelationInput;

  const [items, total] = await prisma.$transaction([
    prisma.service.findMany({
      where,
      skip,
      take,
      orderBy,
      include: serviceInclude,
    }),
    prisma.service.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
}

export async function getServiceById(
  id: string,
  requester?: AuthUser,
): Promise<ServiceWithRelations> {
  const service = await prisma.service.findUnique({
    where: { id },
    include: serviceInclude,
  });
  if (!service || service.isDeleted) {
    throw notFound("Service not found.");
  }

  const isAdmin = requester?.role === "ADMIN";
  const isOwner = requester?.id === service.sellerId;
  if (service.status !== "PUBLISHED" && !isOwner && !isAdmin) {
    throw notFound("Service not found.");
  }
  return service;
}

export async function updateService(
  id: string,
  input: UpdateServiceInput,
  requester: AuthUser,
): Promise<ServiceWithRelations> {
  const service = await prisma.service.findUnique({ where: { id } });
  if (!service || service.isDeleted) {
    throw notFound("Service not found.");
  }
  if (requester.role !== "ADMIN" && service.sellerId !== requester.id) {
    throw forbidden("You can only update your own services.");
  }

  const updateData: Prisma.ServiceUpdateInput = {};
  if (input.title !== undefined) {
    updateData.title = input.title.trim();
  }
  if (input.description !== undefined) {
    updateData.description = input.description.trim();
  }
  if (input.price !== undefined) {
    updateData.price = new Prisma.Decimal(input.price);
  }
  if (input.deliveryDays !== undefined) {
    updateData.deliveryDays = input.deliveryDays;
  }
  if (input.categoryId !== undefined) {
    await assertActiveCategory(input.categoryId);
    updateData.category = { connect: { id: input.categoryId } };
  }

  return prisma.service.update({
    where: { id },
    data: updateData,
    include: serviceInclude,
  });
}

export async function updateServiceStatus(
  id: string,
  status: "PUBLISHED" | "PAUSED",
  requester: AuthUser,
): Promise<ServiceWithRelations> {
  const service = await prisma.service.findUnique({ where: { id } });
  if (!service || service.isDeleted) {
    throw notFound("Service not found.");
  }
  if (requester.role !== "ADMIN" && service.sellerId !== requester.id) {
    throw forbidden("You can only manage your own services.");
  }

  if (service.status === status) {
    return prisma.service.findUniqueOrThrow({
      where: { id },
      include: serviceInclude,
    });
  }

  return prisma.service.update({
    where: { id },
    data: { status },
    include: serviceInclude,
  });
}

export async function softDeleteService(
  id: string,
  requester: AuthUser,
): Promise<{ id: string }> {
  const service = await prisma.service.findUnique({ where: { id } });
  if (!service || service.isDeleted) {
    throw notFound("Service not found.");
  }
  if (requester.role !== "ADMIN" && service.sellerId !== requester.id) {
    throw forbidden("You can only delete your own services.");
  }

  await prisma.service.update({ where: { id }, data: { isDeleted: true } });
  return { id };
}
