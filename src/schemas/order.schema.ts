import { z } from "zod";
import { idParamsSchema, paginationQuery } from "./common";

export { idParamsSchema };

export const orderItemSchema = z.object({
  serviceId: z.string().min(1, "Service id is required"),
  quantity: z
    .number()
    .int("Quantity must be a whole number")
    .positive("Quantity must be greater than zero")
    .max(100, "Quantity must be at most 100")
    .default(1),
});

export const createOrderSchema = z.object({
  items: z
    .array(orderItemSchema)
    .min(1, "An order must contain at least one service")
    .max(20, "An order can contain at most 20 items"),
  email: z.email("Invalid email address"),
  phone: z
    .string()
    .trim()
    .regex(
      /^\+?[0-9][0-9\s().-]{6,19}$/,
      "Invalid phone number. Use a valid phone format, e.g. +8801712345678",
    ),
  requirements: z
    .string()
    .trim()
    .min(20, "Requirements must be at least 20 characters")
    .max(2000, "Requirements must be at most 2000 characters"),
});

export const updateOrderStatusSchema = z
  .object({
    status: z.enum(["IN_PROGRESS", "COMPLETED"]),
    completionNote: z
      .string()
      .trim()
      .min(10, "Completion note must be at least 10 characters")
      .max(2000, "Completion note must be at most 2000 characters")
      .optional(),
  })
  .strict()
  .refine(
    (data) => data.status !== "COMPLETED" || !!data.completionNote,
    {
      message: "completionNote is required when completing an order",
      path: ["completionNote"],
    },
  );

export const orderQuerySchema = paginationQuery.extend({
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"]).optional(),
  clientId: z.string().min(1).optional(),
  sellerId: z.string().min(1).optional(),
  includeDeleted: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
