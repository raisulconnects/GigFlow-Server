import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { validationError } from "../utils/app-error";

interface ValidationSchemas {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
}

type SchemaSection = "body" | "params" | "query";

export function validate(schemas: ValidationSchemas): RequestHandler {
  return (req, _res, next) => {
    const fields: Record<string, string> = {};
    const targets: Array<[ZodType | undefined, unknown, SchemaSection]> = [
      [schemas.body, req.body, "body"],
      [schemas.params, req.params, "params"],
      [schemas.query, req.query, "query"],
    ];

    for (const [schema, data, section] of targets) {
      if (!schema) continue;
      const result = schema.safeParse(data);
      if (!result.success) {
        for (const issue of result.error.issues) {
          const key = issue.path.length > 0 ? issue.path.join(".") : section;
          fields[`${section}.${key}`] = issue.message;
        }
      }
    }

    if (Object.keys(fields).length > 0) {
      next(validationError(fields));
      return;
    }
    next();
  };
}
