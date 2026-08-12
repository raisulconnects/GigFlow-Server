import type { $Enums } from "../generated/prisma/client";

export type UserRole = $Enums.UserRole;
export type ServiceStatus = $Enums.ServiceStatus;
export type OrderStatus = $Enums.OrderStatus;

export interface AuthUser {
  id: string;
  role: UserRole;
}

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
  iat: number;
  exp: number;
}
