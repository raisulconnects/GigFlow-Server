import { Router } from "express";
import * as wishlistController from "../controllers/wishlist.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { requireRole } from "../middlewares/role.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  addWishlistItemSchema,
  idParamsSchema,
  wishlistQuerySchema,
} from "../schemas/wishlist.schema";

const router = Router();

router.post(
  "/",
  requireAuth,
  requireRole("CLIENT"),
  validate({ body: addWishlistItemSchema }),
  wishlistController.add,
);

router.get(
  "/",
  requireAuth,
  requireRole("CLIENT"),
  validate({ query: wishlistQuerySchema }),
  wishlistController.list,
);

router.get(
  "/:id",
  requireAuth,
  requireRole("CLIENT"),
  validate({ params: idParamsSchema }),
  wishlistController.getById,
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("CLIENT"),
  validate({ params: idParamsSchema }),
  wishlistController.remove,
);

export default router;
