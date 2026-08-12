import { z } from "zod";
import { idParamsSchema, paginationQuery } from "./common";

export { idParamsSchema };

export const addWishlistItemSchema = z.object({
  serviceId: z.string().min(1, "Service id is required"),
});

export const wishlistQuerySchema = paginationQuery;

export type AddWishlistItemInput = z.infer<typeof addWishlistItemSchema>;
