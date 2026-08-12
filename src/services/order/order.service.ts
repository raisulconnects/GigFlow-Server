import { Prisma } from "../../generated/prisma/client";
import type { OrderStatus } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import {
  badRequest,
  conflict,
  forbidden,
  notFound,
} from "../../utils/app-error";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";
import type { PaginatedResult } from "../../types/pagination";
import type { AuthUser } from "../../types/auth";
import type {
  CreateOrderInput,
  UpdateOrderStatusInput,
} from "../../schemas/order.schema";

const orderInclude = {
  items: {
    include: {
      service: {
        select: {
          id: true,
          title: true,
          slug: true,
          price: true,
          deliveryDays: true,
        },
      },
    },
  },
  seller: { select: { id: true, name: true, avatarUrl: true } },
  client: { select: { id: true, name: true } },
} satisfies Prisma.OrderInclude;

export type OrderWithRelations = Prisma.OrderGetPayload<{
  include: typeof orderInclude;
}>;

export interface ListOrdersOptions {
  page?: unknown;
  limit?: unknown;
  status?: OrderStatus;
  clientId?: string;
  sellerId?: string;
  includeDeleted?: boolean;
}

export async function createOrder(
  clientId: string,
  input: CreateOrderInput,
): Promise<OrderWithRelations> {
  const serviceIds = input.items.map((item) => item.serviceId);
  const services = await prisma.service.findMany({
    where: { id: { in: serviceIds } },
    include: {
      seller: { select: { id: true, role: true, isDeleted: true } },
    },
  });

  if (services.length !== serviceIds.length) {
    throw badRequest("One or more of the selected services do not exist.");
  }

  for (const service of services) {
    if (service.isDeleted || service.status !== "PUBLISHED") {
      throw badRequest(`Service "${service.title}" is not available for ordering.`);
    }
    if (service.seller.isDeleted || service.seller.role !== "SELLER") {
      throw badRequest("The seller for one of the selected services is unavailable.");
    }
  }

  const sellers = new Set(services.map((service) => service.sellerId));
  if (sellers.size !== 1) {
    throw badRequest("All services in an order must belong to the same seller.");
  }
  const sellerId = services[0].sellerId;

  const orderItems = input.items.map((item) => {
    const service = services.find((candidate) => candidate.id === item.serviceId);
    if (!service) {
      throw badRequest("One or more of the selected services do not exist.");
    }
    const unitPrice = service.price;
    const quantity = item.quantity;
    const subtotal = unitPrice.mul(quantity);
    return { serviceId: service.id, quantity, unitPrice, subtotal };
  });

  const totalAmount = orderItems.reduce(
    (sum, item) => sum.plus(item.subtotal),
    new Prisma.Decimal(0),
  );

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        clientId,
        sellerId,
        email: input.email.trim().toLowerCase(),
        phone: input.phone.trim(),
        requirements: input.requirements.trim(),
        totalAmount,
      },
    });

    await tx.orderItem.createMany({
      data: orderItems.map((item) => ({
        orderId: order.id,
        serviceId: item.serviceId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      })),
    });

    return tx.order.findUniqueOrThrow({
      where: { id: order.id },
      include: orderInclude,
    });
  });
}

export async function listOrders(
  options: ListOrdersOptions,
  requester: AuthUser,
): Promise<PaginatedResult<OrderWithRelations>> {
  const { page, limit, skip, take } = parsePagination(options);

  const where: Prisma.OrderWhereInput = {
    isDeleted: options.includeDeleted && requester.role === "ADMIN"
      ? undefined
      : false,
  };

  if (requester.role === "CLIENT") {
    where.clientId = requester.id;
  } else if (requester.role === "SELLER") {
    where.sellerId = requester.id;
  } else {
    if (options.clientId) where.clientId = options.clientId;
    if (options.sellerId) where.sellerId = options.sellerId;
  }

  if (options.status) {
    where.status = options.status;
  }

  const [items, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: orderInclude,
    }),
    prisma.order.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
}

export async function getOrderById(
  id: string,
  requester: AuthUser,
): Promise<OrderWithRelations> {
  const order = await prisma.order.findUnique({
    where: { id },
    include: orderInclude,
  });
  if (!order || order.isDeleted) {
    throw notFound("Order not found.");
  }

  const isClient = order.clientId === requester.id;
  const isSeller = order.sellerId === requester.id;
  const isAdmin = requester.role === "ADMIN";
  if (!isClient && !isSeller && !isAdmin) {
    throw forbidden("You do not have access to this order.");
  }
  return order;
}

export async function updateOrderStatus(
  id: string,
  input: UpdateOrderStatusInput,
  requester: AuthUser,
): Promise<OrderWithRelations> {
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order || order.isDeleted) {
    throw notFound("Order not found.");
  }

  if (requester.role === "CLIENT") {
    throw forbidden("Clients cannot update order status.");
  }
  const isAssignedSeller = order.sellerId === requester.id;
  const isAdmin = requester.role === "ADMIN";
  if (requester.role === "SELLER" && !isAssignedSeller) {
    throw forbidden("You can only update orders for your own services.");
  }
  if (!isAssignedSeller && !isAdmin) {
    throw forbidden("You do not have access to this order.");
  }

  const { status, completionNote } = input;
  const allowedTransitions: Record<string, OrderStatus[]> = {
    IN_PROGRESS: ["PENDING"],
    COMPLETED: ["IN_PROGRESS"],
  };
  const allowedFrom = allowedTransitions[status];
  if (!allowedFrom || !allowedFrom.includes(order.status)) {
    throw conflict(
      `Invalid status transition from ${order.status} to ${status}.`,
    );
  }

  const result = await prisma.order.updateMany({
    where: { id, status: order.status },
    data: {
      status,
      ...(completionNote ? { completionNote: completionNote.trim() } : {}),
    },
  });
  if (result.count !== 1) {
    throw conflict("The order status changed concurrently. Please try again.");
  }

  return prisma.order.findUniqueOrThrow({
    where: { id },
    include: orderInclude,
  });
}

export async function cancelOrder(
  id: string,
  requester: AuthUser,
): Promise<OrderWithRelations> {
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order || order.isDeleted) {
    throw notFound("Order not found.");
  }

  const isClient = order.clientId === requester.id;
  const isAdmin = requester.role === "ADMIN";
  if (!isClient && !isAdmin) {
    throw forbidden("You cannot cancel this order.");
  }

  const allowedFrom: OrderStatus[] = isAdmin
    ? ["PENDING", "IN_PROGRESS"]
    : ["PENDING"];
  if (!allowedFrom.includes(order.status)) {
    throw conflict(
      `Only ${allowedFrom.join(" or ")} orders can be cancelled.`,
    );
  }

  const result = await prisma.order.updateMany({
    where: { id, status: order.status },
    data: { status: "CANCELLED" },
  });
  if (result.count !== 1) {
    throw conflict("The order status changed concurrently. Please try again.");
  }

  return prisma.order.findUniqueOrThrow({
    where: { id },
    include: orderInclude,
  });
}

export async function softDeleteOrder(
  id: string,
  requester: AuthUser,
): Promise<{ id: string }> {
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order || order.isDeleted) {
    throw notFound("Order not found.");
  }

  const isClient = order.clientId === requester.id;
  const isAdmin = requester.role === "ADMIN";
  if (!isClient && !isAdmin) {
    throw forbidden("You cannot delete this order.");
  }

  await prisma.order.update({ where: { id }, data: { isDeleted: true } });
  return { id };
}
