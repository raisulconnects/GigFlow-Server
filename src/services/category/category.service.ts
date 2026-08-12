import { Prisma } from "../../generated/prisma/client";
import type { Category } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { slugify } from "../../utils/slugify";
import { badRequest, conflict, notFound } from "../../utils/app-error";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";
import type { PaginatedResult } from "../../types/pagination";
import type { AuthUser } from "../../types/auth";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../../schemas/category.schema";

export interface ListCategoriesOptions {
  page?: unknown;
  limit?: unknown;
  includeDeleted?: boolean;
}

export async function createCategory(
  input: CreateCategoryInput,
): Promise<Category> {
  const slug = input.slug ?? slugify(input.name);
  if (!slug) {
    throw badRequest("Could not generate a slug from the category name.");
  }

  const existing = await prisma.category.findFirst({
    where: { OR: [{ name: input.name }, { slug }] },
  });
  if (existing) {
    throw conflict("A category with this name or slug already exists.");
  }

  return prisma.category.create({
    data: {
      name: input.name,
      slug,
      description: input.description ?? null,
    },
  });
}

export async function listCategories(
  options: ListCategoriesOptions,
  requester?: AuthUser,
): Promise<PaginatedResult<Category>> {
  const { page, limit, skip, take } = parsePagination(options);

  const where: Prisma.CategoryWhereInput = {
    isDeleted: options.includeDeleted && requester?.role === "ADMIN" ? undefined : false,
  };

  const [items, total] = await prisma.$transaction([
    prisma.category.findMany({ where, skip, take, orderBy: { name: "asc" } }),
    prisma.category.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
}

export async function getCategoryById(
  id: string,
  includeDeleted = false,
): Promise<Category> {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category || (category.isDeleted && !includeDeleted)) {
    throw notFound("Category not found.");
  }
  return category;
}

export async function updateCategory(
  id: string,
  input: UpdateCategoryInput,
): Promise<Category> {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category || category.isDeleted) {
    throw notFound("Category not found.");
  }

  const updateData: Prisma.CategoryUpdateInput = {};
  if (input.name !== undefined) {
    const duplicateName = await prisma.category.findFirst({
      where: { name: input.name, id: { not: id } },
    });
    if (duplicateName) {
      throw conflict("A category with this name already exists.");
    }
    updateData.name = input.name;
  }
  if (input.slug !== undefined) {
    const duplicateSlug = await prisma.category.findFirst({
      where: { slug: input.slug, id: { not: id } },
    });
    if (duplicateSlug) {
      throw conflict("A category with this slug already exists.");
    }
    updateData.slug = input.slug;
  }
  if (input.description !== undefined) {
    updateData.description = input.description;
  }

  return prisma.category.update({ where: { id }, data: updateData });
}

export async function softDeleteCategory(
  id: string,
): Promise<{ id: string }> {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category || category.isDeleted) {
    throw notFound("Category not found.");
  }

  await prisma.category.update({ where: { id }, data: { isDeleted: true } });
  return { id };
}
