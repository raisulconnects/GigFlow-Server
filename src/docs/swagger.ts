import { env } from "../config/env";

export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "GigFlow API",
    version: "2.0.0",
    description: [
      "GigFlow is a freelance service marketplace REST API.",
      "",
      "## Roles",
      "- **CLIENT** - browse services, place orders, manage wishlist, review completed orders.",
      "- **SELLER** - create/publish services, fulfill orders, submit completion notes.",
      "- **ADMIN** - manage users, categories, services, orders and moderate reviews.",
      "",
      "## Authentication",
      "Most endpoints require an `Authorization: Bearer <access-token>` header. Obtain one via `POST /api/v1/auth/login` or `POST /api/v1/auth/register`. The refresh token is delivered as an HTTP-only cookie (`gigflow_refresh`) and used by `POST /api/v1/auth/refresh`.",
      "",
      "## Conventions",
      "- API version prefix: `/api/v1`",
      "- All successful responses use `{ success, message, data }` (+ `meta` for collections).",
      "- All errors use `{ success: false, message, error: { code, fields? } }`.",
      "- Monetary values are returned as strings (Prisma `Decimal`) to preserve precision.",
    ].join("\n"),
  },
  servers: [{ url: env.API_BASE_URL, description: "GigFlow API" }],
  tags: [
    { name: "Auth", description: "Authentication endpoints" },
    { name: "Users", description: "User management" },
    { name: "Categories", description: "Service categories" },
    { name: "Services", description: "Freelance service listings" },
    { name: "Orders", description: "Order lifecycle and fulfillment" },
    { name: "Reviews", description: "Order reviews" },
    { name: "Wishlist", description: "Saved services" },
    { name: "Health", description: "Health checks" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Enter the access token returned by login/register.",
      },
    },
    parameters: {
      pageParam: {
        in: "query",
        name: "page",
        schema: { type: "integer", minimum: 1, default: 1 },
        description: "Page number (1-indexed).",
      },
      limitParam: {
        in: "query",
        name: "limit",
        schema: { type: "integer", minimum: 1, maximum: 50, default: 10 },
        description: "Number of records per page (max 50).",
      },
    },
    responses: {
      Unauthorized: {
        description: "Missing or invalid credentials.",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
          },
        },
      },
      Forbidden: {
        description: "Authenticated but not permitted to perform the action.",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
          },
        },
      },
      NotFound: {
        description: "Resource does not exist.",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
          },
        },
      },
      ValidationError: {
        description: "Request validation failed (422).",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
          },
        },
      },
      Conflict: {
        description: "Request conflicts with the current state (409).",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
          },
        },
      },
      BadRequest: {
        description: "Invalid request (400).",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
          },
        },
      },
    },
    schemas: {
      ErrorResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string" },
          error: {
            type: "object",
            properties: {
              code: {
                type: "string",
                enum: [
                  "VALIDATION_ERROR",
                  "UNAUTHORIZED",
                  "FORBIDDEN",
                  "NOT_FOUND",
                  "CONFLICT",
                  "BAD_REQUEST",
                  "INTERNAL_SERVER_ERROR",
                ],
              },
              fields: { type: "object", additionalProperties: { type: "string" } },
            },
          },
        },
      },
      Meta: {
        type: "object",
        properties: {
          page: { type: "integer" },
          limit: { type: "integer" },
          total: { type: "integer" },
          totalPages: { type: "integer" },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          email: { type: "string" },
          role: { type: "string", enum: ["CLIENT", "SELLER", "ADMIN"] },
          bio: { type: "string", nullable: true },
          avatarUrl: { type: "string", nullable: true },
          isDeleted: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      PublicUser: {
        type: "object",
        description: "Public profile shown to other users (no email).",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          role: { type: "string", enum: ["CLIENT", "SELLER", "ADMIN"] },
          bio: { type: "string", nullable: true },
          avatarUrl: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      AuthResponse: {
        type: "object",
        properties: {
          user: { $ref: "#/components/schemas/User" },
          accessToken: { type: "string" },
        },
      },
      Category: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          slug: { type: "string" },
          description: { type: "string", nullable: true },
          isDeleted: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      Service: {
        type: "object",
        properties: {
          id: { type: "string" },
          sellerId: { type: "string" },
          categoryId: { type: "string" },
          title: { type: "string" },
          slug: { type: "string" },
          description: { type: "string" },
          price: { type: "string", description: "Decimal value as string" },
          deliveryDays: { type: "integer" },
          status: { type: "string", enum: ["DRAFT", "PUBLISHED", "PAUSED"] },
          isDeleted: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          seller: {
            type: "object",
            properties: {
              id: { type: "string" },
              name: { type: "string" },
              avatarUrl: { type: "string", nullable: true },
            },
          },
          category: {
            type: "object",
            properties: {
              id: { type: "string" },
              name: { type: "string" },
              slug: { type: "string" },
            },
          },
        },
      },
      OrderItem: {
        type: "object",
        properties: {
          id: { type: "string" },
          orderId: { type: "string" },
          serviceId: { type: "string" },
          quantity: { type: "integer" },
          unitPrice: { type: "string" },
          subtotal: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          service: {
            type: "object",
            properties: {
              id: { type: "string" },
              title: { type: "string" },
              slug: { type: "string" },
              price: { type: "string" },
              deliveryDays: { type: "integer" },
            },
          },
        },
      },
      Order: {
        type: "object",
        properties: {
          id: { type: "string" },
          clientId: { type: "string" },
          sellerId: { type: "string" },
          email: { type: "string", description: "Client contact email captured at order time" },
          phone: { type: "string", description: "Client contact phone captured at order time" },
          requirements: { type: "string" },
          completionNote: { type: "string", nullable: true },
          totalAmount: { type: "string" },
          status: {
            type: "string",
            enum: ["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"],
          },
          isDeleted: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          items: { type: "array", items: { $ref: "#/components/schemas/OrderItem" } },
          seller: {
            type: "object",
            properties: {
              id: { type: "string" },
              name: { type: "string" },
              avatarUrl: { type: "string", nullable: true },
            },
          },
          client: {
            type: "object",
            properties: {
              id: { type: "string" },
              name: { type: "string" },
            },
          },
        },
      },
      Review: {
        type: "object",
        properties: {
          id: { type: "string" },
          clientId: { type: "string" },
          serviceId: { type: "string" },
          orderId: { type: "string" },
          rating: { type: "integer", minimum: 1, maximum: 5 },
          comment: { type: "string", nullable: true },
          isDeleted: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          client: {
            type: "object",
            properties: {
              id: { type: "string" },
              name: { type: "string" },
              avatarUrl: { type: "string", nullable: true },
            },
          },
          service: {
            type: "object",
            properties: {
              id: { type: "string" },
              title: { type: "string" },
              slug: { type: "string" },
            },
          },
        },
      },
      WishlistItem: {
        type: "object",
        properties: {
          id: { type: "string" },
          userId: { type: "string" },
          serviceId: { type: "string" },
          isDeleted: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          service: { $ref: "#/components/schemas/Service" },
        },
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Health check",
        description: "Public endpoint that reports API health and database connectivity.",
        security: [],
        responses: {
          "200": {
            description: "API is healthy.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "GigFlow API is healthy" },
                    data: {
                      type: "object",
                      properties: {
                        status: { type: "string", example: "ok" },
                        database: { type: "string", example: "connected" },
                        uptime: { type: "number" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    "/api/v1/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register a new account",
        description:
          "Creates a CLIENT or SELLER account. The ADMIN role can never be selected through public registration. Sets the refresh-token cookie.",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password"],
                properties: {
                  name: { type: "string", example: "John Doe" },
                  email: { type: "string", format: "email", example: "john@example.com" },
                  password: { type: "string", format: "password", minLength: 8, example: "securePassword123" },
                  role: { type: "string", enum: ["CLIENT", "SELLER"], default: "CLIENT" },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Account created.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/AuthResponse" },
                  },
                },
              },
            },
          },
          "409": { $ref: "#/components/responses/Conflict" },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
    },

    "/api/v1/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Log in",
        description:
          "Authenticates a user and returns an access token while setting the refresh-token cookie.",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email", example: "john@example.com" },
                  password: { type: "string", format: "password", example: "securePassword123" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Logged in.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/AuthResponse" },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
    },

    "/api/v1/auth/refresh": {
      post: {
        tags: ["Auth"],
        summary: "Refresh access token",
        description:
          "Rotates the refresh token stored in the HTTP-only cookie and issues a new access token.",
        security: [],
        responses: {
          "200": {
            description: "New tokens issued.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/AuthResponse" },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },

    "/api/v1/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Log out",
        description: "Revokes the current refresh token and clears the refresh-token cookie.",
        security: [],
        responses: {
          "200": {
            description: "Logged out.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { nullable: true },
                  },
                },
              },
            },
          },
        },
      },
    },

    "/api/v1/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Get current user",
        description: "Returns the profile of the authenticated user.",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Current user.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/User" },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },

    "/api/v1/users": {
      get: {
        tags: ["Users"],
        summary: "List users",
        description: "Admin only. Lists users with pagination, search and role filters.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { $ref: "#/components/parameters/pageParam" },
          { $ref: "#/components/parameters/limitParam" },
          { name: "search", in: "query", schema: { type: "string" }, description: "Search by name or email." },
          { name: "role", in: "query", schema: { type: "string", enum: ["CLIENT", "SELLER", "ADMIN"] }, description: "Filter by role." },
          { name: "includeDeleted", in: "query", schema: { type: "boolean" }, description: "Include soft-deleted users (admin)." },
        ],
        responses: {
          "200": {
            description: "Paginated list of users.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { type: "array", items: { $ref: "#/components/schemas/User" } },
                    meta: { $ref: "#/components/schemas/Meta" },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
        },
      },
    },

    "/api/v1/users/{id}": {
      get: {
        tags: ["Users"],
        summary: "Get a user",
        description:
          "Public. Returns a public profile for other users. With a bearer token, self or admin requests return the full profile (email included).",
        security: [],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" }, description: "User id." },
        ],
        responses: {
          "200": {
            description: "User profile (PublicUser for others, full User for self or admin).",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: {
                      oneOf: [
                        { $ref: "#/components/schemas/User" },
                        { $ref: "#/components/schemas/PublicUser" },
                      ],
                    },
                  },
                },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
      patch: {
        tags: ["Users"],
        summary: "Update a user",
        description:
          "Users can update their own profile. Admins can update any profile and change roles.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" }, description: "User id." },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  email: { type: "string", format: "email" },
                  bio: { type: "string", nullable: true },
                  avatarUrl: { type: "string", nullable: true },
                  role: { type: "string", enum: ["CLIENT", "SELLER", "ADMIN"] },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Updated user.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/User" },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
      delete: {
        tags: ["Users"],
        summary: "Delete a user",
        description: "Soft-deletes the account (self or admin). Active refresh tokens are revoked.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" }, description: "User id." },
        ],
        responses: {
          "200": {
            description: "User soft-deleted.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { type: "object", properties: { id: { type: "string" } } },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },

    "/api/v1/categories": {
      post: {
        tags: ["Categories"],
        summary: "Create a category",
        description: "Admin only. Creates a new service category.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name"],
                properties: {
                  name: { type: "string", example: "Web Development" },
                  slug: { type: "string", example: "web-development" },
                  description: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Category created.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/Category" },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "409": { $ref: "#/components/responses/Conflict" },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
      get: {
        tags: ["Categories"],
        summary: "List categories",
        description: "Public. Lists active categories with pagination.",
        security: [],
        parameters: [
          { $ref: "#/components/parameters/pageParam" },
          { $ref: "#/components/parameters/limitParam" },
          { name: "includeDeleted", in: "query", schema: { type: "boolean" }, description: "Include soft-deleted categories (admin)." },
        ],
        responses: {
          "200": {
            description: "Paginated list of categories.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { type: "array", items: { $ref: "#/components/schemas/Category" } },
                    meta: { $ref: "#/components/schemas/Meta" },
                  },
                },
              },
            },
          },
        },
      },
    },

    "/api/v1/categories/{id}": {
      get: {
        tags: ["Categories"],
        summary: "Get a category",
        description: "Public. Returns an active category by id.",
        security: [],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          "200": {
            description: "Category.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/Category" },
                  },
                },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
      patch: {
        tags: ["Categories"],
        summary: "Update a category",
        description: "Admin only. Updates category fields.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  slug: { type: "string" },
                  description: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Updated category.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/Category" },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
          "409": { $ref: "#/components/responses/Conflict" },
        },
      },
      delete: {
        tags: ["Categories"],
        summary: "Delete a category",
        description: "Admin only. Soft-deletes a category. Deleted categories cannot be used by new services.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          "200": {
            description: "Category soft-deleted.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { type: "object", properties: { id: { type: "string" } } },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },

    "/api/v1/services": {
      post: {
        tags: ["Services"],
        summary: "Create a service",
        description: "Seller only. Creates a service. Defaults to DRAFT status; may be created directly as PUBLISHED. The seller automatically becomes the owner.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["categoryId", "title", "description", "price", "deliveryDays"],
                properties: {
                  categoryId: { type: "string" },
                  title: { type: "string", example: "Build a responsive portfolio website" },
                  description: { type: "string", example: "I will build a modern, responsive portfolio website for you with five pages, a contact form and mobile-friendly design." },
                  price: { type: "number", example: 150 },
                  deliveryDays: { type: "integer", example: 7 },
                  status: { type: "string", enum: ["DRAFT", "PUBLISHED"] },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Service created.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/Service" },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "409": { $ref: "#/components/responses/Conflict" },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
      get: {
        tags: ["Services"],
        summary: "List/search services",
        description:
          "Public. Returns published services with search, filter, sort and pagination. With a bearer token, sellers may query their own services (by sellerId) and admins may query any with an optional status filter.",
        security: [],
        parameters: [
          { $ref: "#/components/parameters/pageParam" },
          { $ref: "#/components/parameters/limitParam" },
          { name: "search", in: "query", schema: { type: "string" }, description: "Search title and description." },
          { name: "categoryId", in: "query", schema: { type: "string" }, description: "Filter by category." },
          { name: "sellerId", in: "query", schema: { type: "string" }, description: "Filter by seller (own services for sellers)." },
          { name: "status", in: "query", schema: { type: "string", enum: ["DRAFT", "PUBLISHED", "PAUSED"] }, description: "Filter by status (sellers/admins)." },
          { name: "sortBy", in: "query", schema: { type: "string", enum: ["createdAt", "price", "title", "deliveryDays"] }, description: "Sort field." },
          { name: "sortOrder", in: "query", schema: { type: "string", enum: ["asc", "desc"] }, description: "Sort direction." },
          { name: "minPrice", in: "query", schema: { type: "number" }, description: "Minimum price." },
          { name: "maxPrice", in: "query", schema: { type: "number" }, description: "Maximum price." },
          { name: "includeDeleted", in: "query", schema: { type: "boolean" }, description: "Include soft-deleted services (admin)." },
        ],
        responses: {
          "200": {
            description: "Paginated list of services.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { type: "array", items: { $ref: "#/components/schemas/Service" } },
                    meta: { $ref: "#/components/schemas/Meta" },
                  },
                },
              },
            },
          },
        },
      },
    },

    "/api/v1/services/{id}": {
      get: {
        tags: ["Services"],
        summary: "Get a service",
        description: "Public. Returns a published service. With a bearer token, owners/admins can view non-published services.",
        security: [],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          "200": {
            description: "Service.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/Service" },
                  },
                },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
      patch: {
        tags: ["Services"],
        summary: "Update a service",
        description: "Owner or admin only.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  categoryId: { type: "string" },
                  title: { type: "string" },
                  description: { type: "string" },
                  price: { type: "number" },
                  deliveryDays: { type: "integer" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Updated service.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/Service" },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
      delete: {
        tags: ["Services"],
        summary: "Delete a service",
        description: "Owner or admin only. Soft-deletes the service so it is no longer orderable.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          "200": {
            description: "Service soft-deleted.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { type: "object", properties: { id: { type: "string" } } },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },

    "/api/v1/services/{id}/status": {
      patch: {
        tags: ["Services"],
        summary: "Change service status",
        description: "Owner or admin only. Publishes or pauses a service.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["status"],
                properties: {
                  status: { type: "string", enum: ["PUBLISHED", "PAUSED"] },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Service status updated.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/Service" },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
    },

    "/api/v1/orders": {
      post: {
        tags: ["Orders"],
        summary: "Place an order",
        description:
          "Client only. Creates an order from one or more services (same seller). Prices are calculated server-side from the current service price; contact email, phone and requirements are captured on the order.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["items", "email", "phone", "requirements"],
                properties: {
                  items: {
                    type: "array",
                    items: {
                      type: "object",
                      required: ["serviceId"],
                      properties: {
                        serviceId: { type: "string" },
                        quantity: { type: "integer", default: 1 },
                      },
                    },
                  },
                  email: { type: "string", format: "email", example: "client@example.com" },
                  phone: { type: "string", example: "+8801712345678" },
                  requirements: { type: "string", minLength: 20, maxLength: 2000, example: "I need a responsive five-page website with a contact form and portfolio gallery." },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Order created.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/Order" },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
      get: {
        tags: ["Orders"],
        summary: "List orders",
        description:
          "Authenticated. Clients see their own orders, sellers see orders for their services, admins see all orders with optional clientId/sellerId/status filters.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { $ref: "#/components/parameters/pageParam" },
          { $ref: "#/components/parameters/limitParam" },
          { name: "status", in: "query", schema: { type: "string", enum: ["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"] } },
          { name: "clientId", in: "query", schema: { type: "string" }, description: "Admin only." },
          { name: "sellerId", in: "query", schema: { type: "string" }, description: "Admin only." },
          { name: "includeDeleted", in: "query", schema: { type: "boolean" }, description: "Include soft-deleted orders (admin)." },
        ],
        responses: {
          "200": {
            description: "Paginated list of orders.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { type: "array", items: { $ref: "#/components/schemas/Order" } },
                    meta: { $ref: "#/components/schemas/Meta" },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },

    "/api/v1/orders/{id}": {
      get: {
        tags: ["Orders"],
        summary: "Get an order",
        description:
          "Authenticated. Client (own order), assigned seller, or admin.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          "200": {
            description: "Order details including items, contact info, requirements and completion note.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/Order" },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
      delete: {
        tags: ["Orders"],
        summary: "Delete an order",
        description: "Client (owner) or admin. Soft-deletes the order.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          "200": {
            description: "Order soft-deleted.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { type: "object", properties: { id: { type: "string" } } },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },

    "/api/v1/orders/{id}/status": {
      patch: {
        tags: ["Orders"],
        summary: "Update order status",
        description:
          "Assigned seller or admin. Allowed transitions: PENDING → IN_PROGRESS → COMPLETED. A completionNote is required when completing.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["status"],
                properties: {
                  status: { type: "string", enum: ["IN_PROGRESS", "COMPLETED"] },
                  completionNote: { type: "string", minLength: 10, maxLength: 2000, example: "The requested website has been completed with all five pages and a contact form." },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Order status updated.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/Order" },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
          "409": { $ref: "#/components/responses/Conflict" },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
    },

    "/api/v1/orders/{id}/cancel": {
      patch: {
        tags: ["Orders"],
        summary: "Cancel an order",
        description:
          "Client (own PENDING order) or admin (PENDING or IN_PROGRESS order).",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          "200": {
            description: "Order cancelled.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/Order" },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
          "409": { $ref: "#/components/responses/Conflict" },
        },
      },
    },

    "/api/v1/reviews": {
      post: {
        tags: ["Reviews"],
        summary: "Create a review",
        description:
          "Client only. Reviews a COMPLETED order the client owns. Only one review per order.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["orderId", "serviceId", "rating"],
                properties: {
                  orderId: { type: "string" },
                  serviceId: { type: "string" },
                  rating: { type: "integer", minimum: 1, maximum: 5 },
                  comment: { type: "string", maxLength: 2000 },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Review created.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/Review" },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
          "409": { $ref: "#/components/responses/Conflict" },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
      get: {
        tags: ["Reviews"],
        summary: "List reviews",
        description: "Public. Lists active reviews, optionally filtered by service or client.",
        security: [],
        parameters: [
          { $ref: "#/components/parameters/pageParam" },
          { $ref: "#/components/parameters/limitParam" },
          { name: "serviceId", in: "query", schema: { type: "string" } },
          { name: "clientId", in: "query", schema: { type: "string" } },
          { name: "includeDeleted", in: "query", schema: { type: "boolean" }, description: "Include soft-deleted reviews (admin)." },
        ],
        responses: {
          "200": {
            description: "Paginated list of reviews.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { type: "array", items: { $ref: "#/components/schemas/Review" } },
                    meta: { $ref: "#/components/schemas/Meta" },
                  },
                },
              },
            },
          },
        },
      },
    },

    "/api/v1/reviews/{id}": {
      get: {
        tags: ["Reviews"],
        summary: "Get a review",
        description: "Public. Returns an active review by id.",
        security: [],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          "200": {
            description: "Review.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/Review" },
                  },
                },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
      patch: {
        tags: ["Reviews"],
        summary: "Update a review",
        description: "Review owner or admin.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  rating: { type: "integer", minimum: 1, maximum: 5 },
                  comment: { type: "string", nullable: true },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Updated review.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/Review" },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
      delete: {
        tags: ["Reviews"],
        summary: "Delete a review",
        description: "Review owner or admin. Soft-deletes the review (admin moderation).",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          "200": {
            description: "Review soft-deleted.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { type: "object", properties: { id: { type: "string" } } },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },

    "/api/v1/wishlist": {
      post: {
        tags: ["Wishlist"],
        summary: "Add a service to wishlist",
        description: "Client only. Only active (published) services can be saved.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["serviceId"],
                properties: {
                  serviceId: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Service added to wishlist.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/WishlistItem" },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "409": { $ref: "#/components/responses/Conflict" },
          "422": { $ref: "#/components/responses/ValidationError" },
        },
      },
      get: {
        tags: ["Wishlist"],
        summary: "List wishlist",
        description: "Client only. Returns the authenticated client's saved services.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { $ref: "#/components/parameters/pageParam" },
          { $ref: "#/components/parameters/limitParam" },
        ],
        responses: {
          "200": {
            description: "Paginated wishlist.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { type: "array", items: { $ref: "#/components/schemas/WishlistItem" } },
                    meta: { $ref: "#/components/schemas/Meta" },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
        },
      },
    },

    "/api/v1/wishlist/{id}": {
      get: {
        tags: ["Wishlist"],
        summary: "Get a wishlist item",
        description: "Client only. Returns one of the authenticated client's wishlist items.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          "200": {
            description: "Wishlist item.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/WishlistItem" },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
      delete: {
        tags: ["Wishlist"],
        summary: "Remove a wishlist item",
        description: "Client only. Soft-deletes the wishlist item.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          "200": {
            description: "Wishlist item removed.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { type: "object", properties: { id: { type: "string" } } },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },
  },
};
