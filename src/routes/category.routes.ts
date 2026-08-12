import { Router } from "express";
import * as categoryController from "../controllers/category.controller";
import { optionalAuth, requireAuth } from "../middlewares/auth.middleware";
import { requireRole } from "../middlewares/role.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  categoryQuerySchema,
  createCategorySchema,
  idParamsSchema,
  updateCategorySchema,
} from "../schemas/category.schema";

const router = Router();

router.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  validate({ body: createCategorySchema }),
  categoryController.create,
);

router.get(
  "/",
  optionalAuth,
  validate({ query: categoryQuerySchema }),
  categoryController.list,
);

router.get(
  "/:id",
  validate({ params: idParamsSchema }),
  categoryController.getById,
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validate({ params: idParamsSchema, body: updateCategorySchema }),
  categoryController.update,
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validate({ params: idParamsSchema }),
  categoryController.remove,
);

export default router;
