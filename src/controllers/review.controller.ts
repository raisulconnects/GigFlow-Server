import type { Request, Response } from "express";
import { asyncHandler } from "../utils/async-handler";
import { successResponse } from "../utils/api-response";
import { requireCurrentUser } from "../utils/current-user";
import { getParam } from "../utils/param";
import {
  createReview,
  listReviews,
  getReviewById,
  updateReview,
  softDeleteReview,
} from "../services/review/review.service";
import type { ListReviewsOptions } from "../services/review/review.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const client = requireCurrentUser(req);
  const review = await createReview(client.id, req.body);
  res.status(201).json(successResponse("Review created successfully", review));
});

export const list = asyncHandler(async (req: Request, res: Response) => {
  const result = await listReviews(
    req.query as unknown as ListReviewsOptions,
    req.user,
  );
  res.status(200).json(
    successResponse("Reviews retrieved successfully", result.items, result.meta),
  );
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  const review = await getReviewById(getParam(req.params.id));
  res.status(200).json(successResponse("Review retrieved successfully", review));
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const requester = requireCurrentUser(req);
  const review = await updateReview(getParam(req.params.id), req.body, requester);
  res.status(200).json(successResponse("Review updated successfully", review));
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const requester = requireCurrentUser(req);
  const result = await softDeleteReview(getParam(req.params.id), requester);
  res.status(200).json(successResponse("Review deleted successfully", result));
});
