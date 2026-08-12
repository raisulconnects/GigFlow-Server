import type { Request, Response } from "express";
import { asyncHandler } from "../utils/async-handler";
import { successResponse } from "../utils/api-response";
import { getParam } from "../utils/param";
import {
  createCategory,
  listCategories,
  getCategoryById,
  updateCategory,
  softDeleteCategory,
} from "../services/category/category.service";
import type { ListCategoriesOptions } from "../services/category/category.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const category = await createCategory(req.body);
  res.status(201).json(
    successResponse("Category created successfully", category),
  );
});

export const list = asyncHandler(async (req: Request, res: Response) => {
  const result = await listCategories(
    req.query as unknown as ListCategoriesOptions,
    req.user,
  );
  res.status(200).json(
    successResponse("Categories retrieved successfully", result.items, result.meta),
  );
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  const includeDeleted =
    req.query.includeDeleted === "true" && req.user?.role === "ADMIN";
  const category = await getCategoryById(getParam(req.params.id), includeDeleted);
  res.status(200).json(
    successResponse("Category retrieved successfully", category),
  );
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const category = await updateCategory(getParam(req.params.id), req.body);
  res.status(200).json(
    successResponse("Category updated successfully", category),
  );
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const result = await softDeleteCategory(getParam(req.params.id));
  res.status(200).json(
    successResponse("Category deleted successfully", result),
  );
});
