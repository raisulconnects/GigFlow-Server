import { Router } from "express";
import * as serviceController from "../controllers/service.controller";
import { optionalAuth, requireAuth } from "../middlewares/auth.middleware";
import { requireRole } from "../middlewares/role.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  createServiceSchema,
  idParamsSchema,
  serviceQuerySchema,
  serviceStatusSchema,
  updateServiceSchema,
} from "../schemas/service.schema";

const router = Router();

router.post(
  "/",
  requireAuth,
  requireRole("SELLER"),
  validate({ body: createServiceSchema }),
  serviceController.create,
);

router.get(
  "/",
  optionalAuth,
  validate({ query: serviceQuerySchema }),
  serviceController.list,
);

router.get(
  "/:id",
  optionalAuth,
  validate({ params: idParamsSchema }),
  serviceController.getById,
);

router.patch(
  "/:id/status",
  requireAuth,
  requireRole("SELLER", "ADMIN"),
  validate({ params: idParamsSchema, body: serviceStatusSchema }),
  serviceController.changeStatus,
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("SELLER", "ADMIN"),
  validate({ params: idParamsSchema, body: updateServiceSchema }),
  serviceController.update,
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("SELLER", "ADMIN"),
  validate({ params: idParamsSchema }),
  serviceController.remove,
);

export default router;
