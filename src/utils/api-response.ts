import type { PaginationMeta } from "../types/pagination";

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export function successResponse<T>(
  message: string,
  data: T,
  meta?: PaginationMeta,
): ApiSuccessResponse<T> {
  return {
    success: true,
    message,
    data,
    ...(meta ? { meta } : {}),
  };
}
