import { Router } from "express";
import * as userController from "../controllers/user.controller";
import { optionalAuth, requireAuth } from "../middlewares/auth.middleware";
import { requireRole } from "../middlewares/role.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  idParamsSchema,
  updateProfileSchema,
  userQuerySchema,
} from "../schemas/user.schema";

const router = Router();

router.get(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  validate({ query: userQuerySchema }),
  userController.list,
);

router.get(
  "/:id",
  optionalAuth,
  validate({ params: idParamsSchema }),
  userController.getById,
);

router.patch(
  "/:id",
  requireAuth,
  validate({ params: idParamsSchema, body: updateProfileSchema }),
  userController.update,
);

router.delete(
  "/:id",
  requireAuth,
  validate({ params: idParamsSchema }),
  userController.remove,
);

export default router;
