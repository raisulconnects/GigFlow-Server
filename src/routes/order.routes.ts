import { Router } from "express";
import * as orderController from "../controllers/order.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { requireRole } from "../middlewares/role.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  createOrderSchema,
  idParamsSchema,
  orderQuerySchema,
  updateOrderStatusSchema,
} from "../schemas/order.schema";

const router = Router();

router.post(
  "/",
  requireAuth,
  requireRole("CLIENT"),
  validate({ body: createOrderSchema }),
  orderController.create,
);

router.get(
  "/",
  requireAuth,
  validate({ query: orderQuerySchema }),
  orderController.list,
);

router.get(
  "/:id",
  requireAuth,
  validate({ params: idParamsSchema }),
  orderController.getById,
);

router.patch(
  "/:id/status",
  requireAuth,
  requireRole("SELLER", "ADMIN"),
  validate({ params: idParamsSchema, body: updateOrderStatusSchema }),
  orderController.changeStatus,
);

router.patch(
  "/:id/cancel",
  requireAuth,
  requireRole("CLIENT", "ADMIN"),
  validate({ params: idParamsSchema }),
  orderController.cancel,
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("CLIENT", "ADMIN"),
  validate({ params: idParamsSchema }),
  orderController.remove,
);

export default router;
