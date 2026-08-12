import type { Request, Response } from "express";
import { asyncHandler } from "../utils/async-handler";
import { successResponse } from "../utils/api-response";
import { requireCurrentUser } from "../utils/current-user";
import { getParam } from "../utils/param";
import {
  listUsers,
  getUserById,
  updateUser,
  softDeleteUser,
} from "../services/user/user.service";
import type { ListUsersOptions } from "../services/user/user.service";

export const list = asyncHandler(async (req: Request, res: Response) => {
  const result = await listUsers(req.query as unknown as ListUsersOptions);
  res.status(200).json(
    successResponse("Users retrieved successfully", result.items, result.meta),
  );
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  const user = await getUserById(getParam(req.params.id), req.user);
  res.status(200).json(successResponse("User retrieved successfully", user));
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const requester = requireCurrentUser(req);
  const user = await updateUser(getParam(req.params.id), req.body, requester);
  res.status(200).json(successResponse("User updated successfully", user));
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const requester = requireCurrentUser(req);
  const result = await softDeleteUser(getParam(req.params.id), requester);
  res.status(200).json(successResponse("User deleted successfully", result));
});
