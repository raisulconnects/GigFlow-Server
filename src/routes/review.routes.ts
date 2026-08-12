import { Router } from "express";
import * as reviewController from "../controllers/review.controller";
import { optionalAuth, requireAuth } from "../middlewares/auth.middleware";
import { requireRole } from "../middlewares/role.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  createReviewSchema,
  idParamsSchema,
  reviewQuerySchema,
  updateReviewSchema,
} from "../schemas/review.schema";

const router = Router();

router.post(
  "/",
  requireAuth,
  requireRole("CLIENT"),
  validate({ body: createReviewSchema }),
  reviewController.create,
);

router.get(
  "/",
  optionalAuth,
  validate({ query: reviewQuerySchema }),
  reviewController.list,
);

router.get(
  "/:id",
  validate({ params: idParamsSchema }),
  reviewController.getById,
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("CLIENT", "ADMIN"),
  validate({ params: idParamsSchema, body: updateReviewSchema }),
  reviewController.update,
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("CLIENT", "ADMIN"),
  validate({ params: idParamsSchema }),
  reviewController.remove,
);

export default router;
