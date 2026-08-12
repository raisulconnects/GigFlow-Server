import { z } from "zod";
import { idParamsSchema, paginationQuery, queryBoolean } from "./common";

export { idParamsSchema };

const serviceBaseSchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters")
    .max(120, "Title must be at most 120 characters"),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(5000, "Description must be at most 5000 characters"),
  price: z
    .number()
    .nonnegative("Price must be non-negative")
    .max(1_000_000, "Price is too large")
    .refine(
      (value) => Number.isInteger(value * 100),
      "Price can have at most 2 decimal places",
    ),
  deliveryDays: z
    .number()
    .int("Delivery days must be a whole number")
    .positive("Delivery days must be greater than zero")
    .max(365, "Delivery days must be at most 365"),
});

export const createServiceSchema = serviceBaseSchema.extend({
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
});

export const updateServiceSchema = serviceBaseSchema
  .partial()
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    { message: "Provide at least one field to update", path: [] },
  );

export const serviceStatusSchema = z.object({
  status: z.enum(["PUBLISHED", "PAUSED"]),
});

export const serviceQuerySchema = paginationQuery.extend({
  search: z.string().trim().max(200).optional(),
  categoryId: z.string().min(1).optional(),
  sellerId: z.string().min(1).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "PAUSED"]).optional(),
  sortBy: z
    .enum(["createdAt", "price", "title", "deliveryDays"])
    .optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  includeDeleted: queryBoolean,
});

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
