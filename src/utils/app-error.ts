export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "BAD_REQUEST"
  | "INTERNAL_SERVER_ERROR";

export class AppError extends Error {
  readonly statusCode: number;
  readonly errorCode: ErrorCode;
  readonly fields?: Record<string, string>;

  constructor(
    message: string,
    statusCode: number,
    errorCode: ErrorCode,
    fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.fields = fields;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function badRequest(message: string): AppError {
  return new AppError(message, 400, "BAD_REQUEST");
}

export function unauthorized(message = "Authentication required"): AppError {
  return new AppError(message, 401, "UNAUTHORIZED");
}

export function forbidden(
  message = "You do not have permission to perform this action",
): AppError {
  return new AppError(message, 403, "FORBIDDEN");
}

export function notFound(message = "Resource not found"): AppError {
  return new AppError(message, 404, "NOT_FOUND");
}

export function conflict(message: string): AppError {
  return new AppError(message, 409, "CONFLICT");
}

export function validationError(fields: Record<string, string>): AppError {
  return new AppError("Validation failed", 422, "VALIDATION_ERROR", fields);
}
