import type { Request, Response } from "express";
import { asyncHandler } from "../utils/async-handler";
import { successResponse } from "../utils/api-response";
import { requireCurrentUser } from "../utils/current-user";
import { getParam } from "../utils/param";
import {
  createOrder,
  listOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  softDeleteOrder,
} from "../services/order/order.service";
import type { ListOrdersOptions } from "../services/order/order.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const client = requireCurrentUser(req);
  const order = await createOrder(client.id, req.body);
  res.status(201).json(successResponse("Order created successfully", order));
});

export const list = asyncHandler(async (req: Request, res: Response) => {
  const requester = requireCurrentUser(req);
  const result = await listOrders(
    req.query as unknown as ListOrdersOptions,
    requester,
  );
  res.status(200).json(
    successResponse("Orders retrieved successfully", result.items, result.meta),
  );
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  const requester = requireCurrentUser(req);
  const order = await getOrderById(getParam(req.params.id), requester);
  res.status(200).json(successResponse("Order retrieved successfully", order));
});

export const changeStatus = asyncHandler(async (req: Request, res: Response) => {
  const requester = requireCurrentUser(req);
  const order = await updateOrderStatus(getParam(req.params.id), req.body, requester);
  res.status(200).json(
    successResponse("Order status updated successfully", order),
  );
});

export const cancel = asyncHandler(async (req: Request, res: Response) => {
  const requester = requireCurrentUser(req);
  const order = await cancelOrder(getParam(req.params.id), requester);
  res.status(200).json(successResponse("Order cancelled successfully", order));
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const requester = requireCurrentUser(req);
  const result = await softDeleteOrder(getParam(req.params.id), requester);
  res.status(200).json(successResponse("Order deleted successfully", result));
});
