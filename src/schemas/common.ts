import { z } from "zod";

export const idParamsSchema = z.object({
  id: z.string().min(1, "Invalid resource id"),
});

export const queryBoolean = z
  .enum(["true", "false"])
  .transform((value) => value === "true")
  .optional();

export const paginationQuery = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
});
