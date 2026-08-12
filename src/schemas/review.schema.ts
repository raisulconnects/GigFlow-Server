import { z } from "zod";
import { idParamsSchema, paginationQuery } from "./common";

export { idParamsSchema };

export const createReviewSchema = z.object({
  orderId: z.string().min(1, "Order id is required"),
  serviceId: z.string().min(1, "Service id is required"),
  rating: z
    .number()
    .int("Rating must be a whole number")
    .min(1, "Rating must be between 1 and 5")
    .max(5, "Rating must be between 1 and 5"),
  comment: z
    .string()
    .trim()
    .min(3, "Comment must be at least 3 characters")
    .max(2000, "Comment must be at most 2000 characters")
    .optional(),
});

export const updateReviewSchema = z
  .object({
    rating: z
      .number()
      .int("Rating must be a whole number")
      .min(1, "Rating must be between 1 and 5")
      .max(5, "Rating must be between 1 and 5")
      .optional(),
    comment: z
      .string()
      .trim()
      .min(3, "Comment must be at least 3 characters")
      .max(2000, "Comment must be at most 2000 characters")
      .nullable()
      .optional(),
  })
  .strict()
  .refine(
    (data) => data.rating !== undefined || data.comment !== undefined,
    { message: "Provide at least one field to update", path: [] },
  );

export const reviewQuerySchema = paginationQuery.extend({
  serviceId: z.string().min(1).optional(),
  clientId: z.string().min(1).optional(),
  includeDeleted: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
