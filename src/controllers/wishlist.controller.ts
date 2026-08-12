import type { Request, Response } from "express";
import { asyncHandler } from "../utils/async-handler";
import { successResponse } from "../utils/api-response";
import { requireCurrentUser } from "../utils/current-user";
import { getParam } from "../utils/param";
import {
  addWishlistItem,
  listWishlistItems,
  getWishlistItemById,
  removeWishlistItem,
} from "../services/wishlist/wishlist.service";

export const add = asyncHandler(async (req: Request, res: Response) => {
  const user = requireCurrentUser(req);
  const item = await addWishlistItem(user.id, req.body.serviceId);
  res.status(201).json(
    successResponse("Service added to wishlist successfully", item),
  );
});

export const list = asyncHandler(async (req: Request, res: Response) => {
  const user = requireCurrentUser(req);
  const result = await listWishlistItems(user.id, req.query);
  res.status(200).json(
    successResponse("Wishlist retrieved successfully", result.items, result.meta),
  );
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  const user = requireCurrentUser(req);
  const item = await getWishlistItemById(getParam(req.params.id), user.id);
  res.status(200).json(
    successResponse("Wishlist item retrieved successfully", item),
  );
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const user = requireCurrentUser(req);
  const result = await removeWishlistItem(getParam(req.params.id), user);
  res.status(200).json(
    successResponse("Wishlist item removed successfully", result),
  );
});
