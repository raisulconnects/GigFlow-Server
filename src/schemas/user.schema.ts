import { z } from "zod";
import { idParamsSchema, queryBoolean } from "./common";

export { idParamsSchema };

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name must be at most 100 characters")
      .optional(),
    email: z.email("Invalid email address").optional(),
    bio: z
      .string()
      .max(1000, "Bio must be at most 1000 characters")
      .nullable()
      .optional(),
    avatarUrl: z.url("Invalid avatar URL").nullable().optional(),
    role: z.enum(["CLIENT", "SELLER", "ADMIN"]).optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.name !== undefined ||
      data.email !== undefined ||
      data.bio !== undefined ||
      data.avatarUrl !== undefined ||
      data.role !== undefined,
    { message: "Provide at least one field to update", path: [] },
  );

export const userQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
  search: z.string().trim().max(200).optional(),
  role: z.enum(["CLIENT", "SELLER", "ADMIN"]).optional(),
  includeDeleted: queryBoolean,
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
