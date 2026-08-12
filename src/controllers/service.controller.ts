import type { Request, Response } from "express";
import { asyncHandler } from "../utils/async-handler";
import { successResponse } from "../utils/api-response";
import { requireCurrentUser } from "../utils/current-user";
import { getParam } from "../utils/param";
import {
  createService,
  listServices,
  getServiceById,
  updateService,
  updateServiceStatus,
  softDeleteService,
} from "../services/service/service.service";
import type { ListServicesOptions } from "../services/service/service.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const seller = requireCurrentUser(req);
  const service = await createService(seller.id, req.body);
  res.status(201).json(
    successResponse("Service created successfully", service),
  );
});

export const list = asyncHandler(async (req: Request, res: Response) => {
  const result = await listServices(
    req.query as unknown as ListServicesOptions,
    req.user,
  );
  res.status(200).json(
    successResponse("Services retrieved successfully", result.items, result.meta),
  );
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  const service = await getServiceById(getParam(req.params.id), req.user);
  res.status(200).json(
    successResponse("Service retrieved successfully", service),
  );
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const requester = requireCurrentUser(req);
  const service = await updateService(getParam(req.params.id), req.body, requester);
  res.status(200).json(
    successResponse("Service updated successfully", service),
  );
});

export const changeStatus = asyncHandler(async (req: Request, res: Response) => {
  const requester = requireCurrentUser(req);
  const service = await updateServiceStatus(
    getParam(req.params.id),
    req.body.status,
    requester,
  );
  res.status(200).json(
    successResponse("Service status updated successfully", service),
  );
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const requester = requireCurrentUser(req);
  const result = await softDeleteService(getParam(req.params.id), requester);
  res.status(200).json(
    successResponse("Service deleted successfully", result),
  );
});
