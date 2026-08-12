import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { Prisma } from "../generated/prisma/client";
import { AppError, type ErrorCode } from "../utils/app-error";

function isPrismaKnownError(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return error instanceof Prisma.PrismaClientKnownRequestError;
}

export const errorHandler: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next,
) => {
  let statusCode = 500;
  let message = "Internal server error";
  let errorCode: ErrorCode = "INTERNAL_SERVER_ERROR";
  let fields: Record<string, string> | undefined;

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    errorCode = error.errorCode;
    fields = error.fields;
  } else if (error instanceof ZodError) {
    statusCode = 422;
    errorCode = "VALIDATION_ERROR";
    message = "Validation failed";
    fields = {};
    for (const issue of error.issues) {
      const key = issue.path.length > 0 ? issue.path.join(".") : "unknown";
      fields[key] = issue.message;
    }
  } else if (isPrismaKnownError(error)) {
    if (error.code === "P2002") {
      statusCode = 409;
      errorCode = "CONFLICT";
      message = "A record with the same value already exists.";
    } else if (error.code === "P2025") {
      statusCode = 404;
      errorCode = "NOT_FOUND";
      message = "Resource not found.";
    } else if (error.code === "P2003") {
      statusCode = 400;
      errorCode = "BAD_REQUEST";
      message = "A referenced record does not exist.";
    }
  }

  if (statusCode >= 500) {
    console.error("[error]", error);
  }

  res.status(statusCode).json({
    success: false,
    message,
    error: {
      code: errorCode,
      ...(fields ? { fields } : {}),
    },
  });
};
