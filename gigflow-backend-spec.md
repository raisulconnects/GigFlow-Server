# GigFlow — Backend PRD & Technical Specification

**Project Name:** GigFlow  
**Product:** Freelance Service Marketplace  
**Document:** Backend `spec.md`  
**Version:** 2.0  
**Status:** Implementation-ready  
**Audience:** Backend development agent  
**Primary Goal:** Build a production-ready, scalable, modular REST API for GigFlow using Express.js, TypeScript, Prisma ORM, and PostgreSQL hosted on Supabase.

---

# 1. Product Overview

GigFlow is a freelance service marketplace.

The platform connects:

- **Clients** who want to purchase freelance services.
- **Sellers** who create and fulfill freelance services.
- **Admins** who manage the marketplace.

The core business flow is:

```text
Seller registers
    ↓
Creates a service
    ↓
Publishes service
    ↓
Client discovers service
    ↓
Client places order
    ↓
Client provides:
    - Email
    - Phone number
    - Project requirements
    ↓
Seller receives order
    ↓
Seller starts work
    ↓
Seller completes order
    ↓
Seller provides completion note
    ↓
Client sees completion note
    ↓
Client leaves review
```

GigFlow is intentionally a marketplace/order-management application, not a payment processor.

Real payment processing, escrow, live chat, and file-delivery infrastructure are outside the initial scope.

---

# 2. Assignment Requirements

The backend MUST satisfy the following assignment requirements.

## Required Stack

- Express.js
- TypeScript
- PostgreSQL / Supabase
- Prisma ORM
- JWT Authentication
- bcrypt
- dotenv
- CORS

## Database

- Normalized relational database
- Minimum 4 major services/modules
- At least 2 enums
- Proper relationships
- Soft delete
- Created and updated timestamps
- Prisma `@@map()`
- Primary keys
- Validation-ready fields
- Status fields
- Optional fields where appropriate

## Authentication

- Registration
- Login
- bcrypt password hashing
- JWT authentication

## CRUD

Every major module should support:

- Create
- Get all
- Get by ID
- Update
- Soft delete

## Prisma

Demonstrate:

- Prisma Client
- Prisma Migrate
- Prisma Studio
- Relations
- Enums
- Indexes

## Code Quality

- Modular architecture
- Meaningful naming
- No unnecessary duplication
- Type safety

## API Documentation

Document:

- Endpoint
- HTTP method
- Description
- Request body
- Response
- Status codes

## Frontend Integration

- Frontend consumes backend APIs
- Authentication works end-to-end
- CRUD operations update frontend UI without requiring a full page reload

---

# 3. Technology Stack

Use exactly this core stack unless explicitly approved otherwise.

```text
Runtime:
Node.js

Language:
TypeScript

Framework:
Express.js

Database:
PostgreSQL

Database Provider:
Supabase

ORM:
Prisma

Authentication:
JWT

Password Hashing:
bcrypt

Validation:
Zod

Environment:
dotenv

CORS:
cors

API Documentation:
Swagger / OpenAPI

Development:
tsx / appropriate TypeScript dev runner

Production:
Compiled TypeScript + Node.js
```

Do not replace Prisma with another ORM.

Do not replace PostgreSQL with MongoDB.

Do not introduce unnecessary infrastructure.

---

# 4. Recommended Project Structure

Use a clean modular architecture.

```text
server/
│
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
│
├── src/
│   ├── app.ts
│   ├── server.ts
│   │
│   ├── config/
│   │   └── env.ts
│   │
│   ├── lib/
│   │   ├── prisma.ts
│   │   └── jwt.ts
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.ts
│   │   ├── role.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── not-found.middleware.ts
│   │   └── validate.middleware.ts
│   │
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   ├── category.routes.ts
│   │   ├── service.routes.ts
│   │   ├── order.routes.ts
│   │   ├── review.routes.ts
│   │   └── wishlist.routes.ts
│   │
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   ├── category.controller.ts
│   │   ├── service.controller.ts
│   │   ├── order.controller.ts
│   │   ├── review.controller.ts
│   │   └── wishlist.controller.ts
│   │
│   ├── services/
│   │   ├── auth/
│   │   ├── user/
│   │   ├── category/
│   │   ├── service/
│   │   ├── order/
│   │   ├── review/
│   │   └── wishlist/
│   │
│   ├── schemas/
│   │   ├── auth.schema.ts
│   │   ├── user.schema.ts
│   │   ├── category.schema.ts
│   │   ├── service.schema.ts
│   │   ├── order.schema.ts
│   │   ├── review.schema.ts
│   │   └── wishlist.schema.ts
│   │
│   ├── types/
│   │   ├── auth.ts
│   │   ├── express.d.ts
│   │   └── pagination.ts
│   │
│   └── utils/
│       ├── api-response.ts
│       ├── app-error.ts
│       ├── pagination.ts
│       └── async-handler.ts
│
├── .env
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

Controllers should remain thin.

Business logic belongs in services.

Database access should be performed through Prisma in the service layer.

---

# 5. Architecture

Use the following request flow:

```text
HTTP Request
     ↓
Route
     ↓
Middleware
     ↓
Validation
     ↓
Controller
     ↓
Service
     ↓
Prisma Client
     ↓
PostgreSQL / Supabase
     ↓
Service
     ↓
Controller
     ↓
Consistent API Response
```

Responsibilities:

## Routes

Define endpoints and middleware.

## Middleware

Handle:

- Authentication
- Authorization
- Validation
- Error handling

## Controllers

Handle:

- HTTP request
- HTTP response
- Calling services

Controllers should not contain substantial business logic.

## Services

Handle:

- Business rules
- Prisma queries
- Authorization rules requiring domain data
- Transactions
- Order lifecycle logic

## Schemas

Handle request validation with Zod.

---

# 6. User Roles

GigFlow has three roles.

```text
CLIENT
SELLER
ADMIN
```

## CLIENT

Can:

- Browse published services
- View service details
- Create orders
- Provide contact information and requirements
- View own orders
- Cancel eligible orders
- Manage wishlist
- Review completed orders
- Manage own profile

## SELLER

Can:

- Create services
- Update own services
- Publish/pause own services
- Delete own services
- View orders associated with own services
- Update eligible order statuses
- Add a completion note when completing an order
- Manage own profile

## ADMIN

Can:

- Manage users
- Manage categories
- Manage services
- Manage orders
- Moderate reviews
- Access administrative data

Backend authorization must always enforce these rules.

Never rely on frontend role checks for security.

---

# 7. Database Design

Use PostgreSQL through Supabase.

The schema should be normalized and relational.

Core entities:

```text
User
Category
Service
Order
OrderItem
Review
WishlistItem
```

This gives more than the required four major modules.

---

# 8. Prisma Conventions

Every model should:

- Have a primary key
- Have `createdAt`
- Have `updatedAt`
- Support soft delete where applicable
- Use appropriate indexes
- Use explicit relations
- Use `@@map()`

Example:

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  isDeleted Boolean  @default(false)

  @@map("users")
}
```

Use database table names in snake_case/plural form where appropriate.

---

# 9. Enums

At minimum implement:

```prisma
enum UserRole {
  CLIENT
  SELLER
  ADMIN
}

enum ServiceStatus {
  DRAFT
  PUBLISHED
  PAUSED
}

enum OrderStatus {
  PENDING
  IN_PROGRESS
  COMPLETED
  CANCELLED
}
```

Three enums exceed the assignment's minimum requirement.

---

# 10. User Model

Conceptual model:

```text
User
├── id
├── name
├── email
├── passwordHash
├── role
├── bio
├── avatarUrl
├── isDeleted
├── createdAt
└── updatedAt
```

Relationships:

```text
User
 ├── services
 ├── clientOrders
 ├── sellerOrders
 ├── reviews
 └── wishlistItems
```

Requirements:

- Email unique
- Email normalized to lowercase
- Password stored only as bcrypt hash
- Never return `passwordHash` in API responses
- Role defaults to `CLIENT`
- Public registration may create CLIENT or SELLER
- ADMIN must never be selectable through ordinary public registration

Recommended indexes:

```text
email
role
isDeleted
```

---

# 11. Category Model

Fields:

```text
id
name
slug
description
isDeleted
createdAt
updatedAt
```

Relationship:

```text
Category
   ↓
Services
```

Requirements:

- Name unique among active categories
- Slug unique
- Soft delete
- Cannot be used for new services after deletion

Indexes:

```text
slug
isDeleted
```

---

# 12. Service Model

A `Service` represents a freelance offering.

Fields:

```text
id
sellerId
categoryId
title
slug
description
price
deliveryDays
status
isDeleted
createdAt
updatedAt
```

Relationships:

```text
Service
 ├── Seller/User
 ├── Category
 ├── OrderItems
 ├── Reviews
 └── WishlistItems
```

Requirements:

- Seller must have SELLER role
- Price must be non-negative
- Delivery days must be greater than zero
- Title required
- Description required
- Category required
- Status defaults to DRAFT
- Only seller/admin can modify
- Only published and non-deleted services are publicly orderable

Indexes:

```text
sellerId
categoryId
status
isDeleted
createdAt
```

Use indexes appropriate to the actual query patterns.

---

# 13. Order Model

The Order is the central business entity.

It represents a client's purchase request.

Fields:

```text
id
clientId
sellerId
email
phone
requirements
completionNote
totalAmount
status
isDeleted
createdAt
updatedAt
```

Relationships:

```text
Order
 ├── Client/User
 ├── Seller/User
 ├── OrderItems
 └── Review relationship where applicable
```

---

# 14. Order Contact Information

When a client purchases a service, the order form MUST collect:

```text
email
phone
```

Both are required.

Important:

These values should be stored on the order itself rather than relying exclusively on the user's current profile.

Reason:

The order should preserve the contact information supplied for that particular purchase.

For example:

```text
User profile email:
old-email@example.com

Order email:
current-project@example.com
```

The order retains:

```text
current-project@example.com
```

even if the user later updates their profile.

Validation:

### Email

- Required
- Valid email format
- Normalize to lowercase

### Phone

- Required
- Validate a reasonable phone format
- Store as string, not numeric type
- Support international formats where practical

Do not over-restrict phone validation to one country unless the product requirement explicitly changes.

---

# 15. Client Requirements

When placing an order, the client MUST provide project requirements/instructions.

Field:

```text
requirements
```

Recommended constraints:

```text
Required
Minimum: 20 characters
Maximum: 2000 characters
```

Example:

```text
I need a five-page photography portfolio website.
I already have the logo and images. Please make the
site responsive and include a contact form.
```

The purpose is to give the seller enough information to understand what the client expects.

The requirements should be displayed to the seller in the order details.

---

# 16. Seller Completion Note

When the seller marks an order as `COMPLETED`, a completion note MUST be provided.

Field:

```text
completionNote
```

Recommended constraints:

```text
Required when completing
Minimum: 10 characters
Maximum: 2000 characters
```

Example:

```text
The website has been completed. I implemented all five
pages, made the layout responsive, and added the contact form.
The final version is ready for your review.
```

This creates two-way communication inside the order:

```text
CLIENT
requirements
      ↓
SELLER
completionNote
      ↓
CLIENT
review
```

The completion note should become available to the client after completion.

It should not be freely editable after the order is completed.

---

# 17. Order Items

Use an `OrderItem` model even if the initial UI usually orders one service.

Fields:

```text
id
orderId
serviceId
quantity
unitPrice
subtotal
createdAt
updatedAt
```

Reason for snapshot fields:

If a seller changes the service price later, historical orders must not change.

When an order is created:

```text
unitPrice = current service price
subtotal = unitPrice × quantity
```

The backend calculates these values.

The client must never be trusted to provide the final total.

Relationships:

```text
Order
  ↓
OrderItems
  ↓
Service
```

---

# 18. Price Calculation

When creating an order:

1. Fetch the service.
2. Verify it exists.
3. Verify it is not deleted.
4. Verify it is `PUBLISHED`.
5. Verify seller is valid.
6. Validate quantity.
7. Read current service price from the database.
8. Calculate subtotal.
9. Calculate total.
10. Store price snapshot in `OrderItem`.

Never trust:

```text
clientTotal
clientPrice
```

as authoritative values.

The backend is the source of truth.

---

# 19. Order Lifecycle

Allowed lifecycle:

```text
PENDING
   ↓
IN_PROGRESS
   ↓
COMPLETED
```

Cancellation may be allowed:

```text
PENDING → CANCELLED
```

Potentially:

```text
IN_PROGRESS → CANCELLED
```

only if the business rules explicitly permit it.

Do not allow arbitrary status transitions.

Examples of invalid transitions:

```text
COMPLETED → PENDING
COMPLETED → IN_PROGRESS
CANCELLED → IN_PROGRESS
CANCELLED → COMPLETED
```

The service layer must enforce transitions.

---

# 20. Completing an Order

Endpoint:

```http
PATCH /api/v1/orders/:id/status
```

Request:

```json
{
  "status": "COMPLETED",
  "completionNote": "The requested website has been completed..."
}
```

Rules:

- Only the seller associated with the order or an authorized admin can complete it.
- Seller must be associated with the order.
- Current status must permit completion.
- `completionNote` is required.
- Completion note must pass validation.
- Order status becomes `COMPLETED`.

A seller cannot mark another seller's order as completed.

---

# 21. Order Creation

Endpoint:

```http
POST /api/v1/orders
```

Example request:

```json
{
  "items": [
    {
      "serviceId": "service-id",
      "quantity": 1
    }
  ],
  "email": "client@example.com",
  "phone": "+8801712345678",
  "requirements": "I need a responsive five-page website..."
}
```

The backend should:

1. Authenticate client.
2. Validate request.
3. Validate email.
4. Validate phone.
5. Validate requirements.
6. Validate service(s).
7. Verify service availability.
8. Calculate prices.
9. Determine seller relationship.
10. Create order and items transactionally.
11. Return created order.

Use a Prisma transaction for the order creation operation.

---

# 22. Seller and Client Relationship

For the initial product, an order can have one seller.

If multiple services are eventually supported in one cart, either:

- Enforce that all items in one order belong to the same seller, or
- Split the cart into separate seller orders.

For assignment simplicity, the recommended implementation is:

> **One order belongs to one seller.**

The client may order one or multiple services from that seller if desired.

Do not build a complex multi-vendor checkout system unless explicitly requested.

---

# 23. Review Model

Fields:

```text
id
clientId
serviceId
orderId
rating
comment
isDeleted
createdAt
updatedAt
```

Relationships:

```text
Review
 ├── Client/User
 ├── Service
 └── Order
```

Rules:

- Only CLIENT users can create reviews.
- Client must own the associated order.
- Order must be `COMPLETED`.
- Client can review only after completion.
- A client should not create duplicate reviews for the same completed order/service combination.
- Rating range: 1–5.
- Comment optional or required depending on validation decision.
- Client can update/delete own review.
- Admin can moderate reviews.

Indexes:

```text
serviceId
clientId
orderId
```

---

# 24. Wishlist Model

Fields:

```text
id
userId
serviceId
createdAt
updatedAt
isDeleted
```

Rules:

- Only CLIENT users need wishlist functionality.
- A client cannot add the same active service twice.
- Deleted wishlist records may be soft deleted.
- Adding a previously soft-deleted wishlist relationship may restore it rather than creating duplicates.

Use a uniqueness strategy appropriate for the soft-delete design.

---

# 25. Soft Delete

The assignment explicitly requires soft delete.

Use:

```text
isDeleted Boolean @default(false)
```

Do not physically delete major business records during normal API deletion.

Soft-delete candidates:

```text
User
Category
Service
Review
WishlistItem
Order
```

For normal reads:

```text
isDeleted = false
```

Admin endpoints may optionally expose deleted records.

Soft-deleted services must not:

- Appear in public marketplace results
- Be newly ordered
- Be added to wishlist

---

# 26. Timestamps

Every major model must contain:

```text
createdAt
updatedAt
```

Use Prisma:

```prisma
createdAt DateTime @default(now())
updatedAt DateTime @updatedAt
```

Do not manually update `updatedAt` in every controller.

---

# 27. Authentication

Implement:

```text
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
GET  /api/v1/auth/me
```

---

# 28. Registration

Endpoint:

```http
POST /api/v1/auth/register
```

Request:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "role": "CLIENT"
}
```

Seller registration:

```json
{
  "name": "Jane Seller",
  "email": "jane@example.com",
  "password": "securePassword123",
  "role": "SELLER"
}
```

Rules:

- Validate all fields.
- Normalize email.
- Check duplicate email.
- Hash password using bcrypt.
- Never store plaintext password.
- Never allow ADMIN role through public registration.
- Return safe user data.

---

# 29. Password Hashing

Use bcrypt.

Never store:

```text
password
```

Store:

```text
passwordHash
```

Use an appropriate bcrypt cost factor.

Never return passwordHash through any API response.

---

# 30. Login

Endpoint:

```http
POST /api/v1/auth/login
```

Request:

```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

Process:

```text
Find user
   ↓
Check not deleted
   ↓
Compare bcrypt hash
   ↓
Generate JWT
   ↓
Return authentication response
```

Invalid credentials should return an appropriate generic authentication error.

Do not reveal whether the email or password was specifically wrong.

---

# 31. JWT Authentication

Use JWT for authentication.

Token should contain minimal claims, such as:

```text
sub
role
iat
exp
```

Do not put sensitive information into JWT payloads.

Use environment variables for signing secrets.

Example:

```env
JWT_ACCESS_SECRET=
JWT_ACCESS_EXPIRES_IN=
JWT_REFRESH_SECRET=
JWT_REFRESH_EXPIRES_IN=
```

---

# 32. Refresh Token Strategy

Prefer:

- Short-lived access token
- Longer-lived refresh token
- Refresh token stored securely, preferably HTTP-only cookie
- Refresh token rotation/revocation strategy where practical

Do not store long-lived refresh tokens in localStorage.

If refresh-token persistence is implemented, store only a secure hash/token identifier rather than unnecessary plaintext credentials.

Logout should invalidate/revoke the refresh mechanism.

---

# 33. Authentication Middleware

Authenticated requests should use:

```text
Authorization: Bearer <access-token>
```

Middleware should:

1. Read Authorization header.
2. Extract token.
3. Verify JWT.
4. Attach authenticated user context to request.
5. Continue.

Example request context:

```text
req.user = {
  id,
  role
}
```

---

# 34. Role Authorization

Create reusable role middleware.

Example:

```text
requireAuth()
requireRole("ADMIN")
requireRole("SELLER")
```

Ownership rules should be handled in the relevant service layer.

Example:

A SELLER can update:

```text
their own service
```

but not:

```text
another seller's service
```

---

# 35. User APIs

Base:

```text
/api/v1/users
```

Endpoints:

```http
GET    /api/v1/users
GET    /api/v1/users/:id
PATCH  /api/v1/users/:id
DELETE /api/v1/users/:id
```

Rules:

- Admin can list users.
- Users can view appropriate profile information.
- Users can update their own profile.
- Admin can update/manage users where authorized.
- Delete is soft delete.
- Password fields must never appear in responses.

---

# 36. Category APIs

Base:

```text
/api/v1/categories
```

Endpoints:

```http
POST   /api/v1/categories
GET    /api/v1/categories
GET    /api/v1/categories/:id
PATCH  /api/v1/categories/:id
DELETE /api/v1/categories/:id
```

Rules:

- Admin creates/updates/deletes categories.
- Public users can list active categories.
- Public users can retrieve active category information.
- Soft delete.
- Prevent invalid duplicate names/slugs.

---

# 37. Service APIs

Base:

```text
/api/v1/services
```

Endpoints:

```http
POST   /api/v1/services
GET    /api/v1/services
GET    /api/v1/services/:id
PATCH  /api/v1/services/:id
DELETE /api/v1/services/:id
```

Additional useful operation may be implemented:

```http
PATCH /api/v1/services/:id/status
```

if it provides cleaner status management.

Rules:

### Create

- Authenticated SELLER only
- Seller becomes owner automatically
- Validate category
- Default DRAFT

### Read

Public users can view:

```text
published + non-deleted services
```

Seller can view own services.

Admin can view all appropriate services.

### Update

Only owner or admin.

### Delete

Soft delete only.

---

# 38. Service Search and Filtering

`GET /api/v1/services` should support practical query parameters.

Possible parameters:

```text
page
limit
search
categoryId
sellerId
status
sortBy
sortOrder
minPrice
maxPrice
```

Example:

```text
GET /api/v1/services?search=react&categoryId=abc&page=1&limit=12
```

Public status should default to:

```text
PUBLISHED
```

unless the requester is authorized to access management data.

---

# 39. Pagination

Use consistent pagination.

Example:

```text
?page=1&limit=10
```

Response:

```json
{
  "success": true,
  "message": "Services retrieved successfully",
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

Set reasonable maximum limits.

Do not allow clients to request thousands of records in one request.

---

# 40. Order APIs

Base:

```text
/api/v1/orders
```

Endpoints:

```http
POST   /api/v1/orders
GET    /api/v1/orders
GET    /api/v1/orders/:id
PATCH  /api/v1/orders/:id/status
DELETE /api/v1/orders/:id
```

Optional dedicated cancellation endpoint:

```http
PATCH /api/v1/orders/:id/cancel
```

may be used if it makes business rules clearer.

---

# 41. Order List Rules

Client:

```text
GET /api/v1/orders
```

returns their own orders.

Seller:

```text
GET /api/v1/orders
```

returns orders associated with their services.

Admin:

returns authorized administrative order data.

Never allow a client to retrieve another client's order by changing an ID.

---

# 42. Order Detail Rules

Endpoint:

```http
GET /api/v1/orders/:id
```

Access:

```text
Client → own order
Seller → order for their service
Admin → authorized administrative access
```

Response should include:

- Order information
- Client contact information as appropriate
- Requirements
- Completion note when available
- Service/order items
- Seller information as appropriate
- Status
- Price information
- Timestamps

Do not expose unnecessary private user information.

---

# 43. Order Cancellation

Cancellation should be restricted by status.

Recommended:

```text
PENDING → CANCELLED
```

Optionally allow:

```text
IN_PROGRESS → CANCELLED
```

only if business rules justify it.

Client can cancel their own eligible order.

Seller cannot arbitrarily cancel another user's order unless explicitly allowed.

Admin may manage cancellation where appropriate.

---

# 44. Review APIs

Base:

```text
/api/v1/reviews
```

Endpoints:

```http
POST   /api/v1/reviews
GET    /api/v1/reviews
GET    /api/v1/reviews/:id
PATCH  /api/v1/reviews/:id
DELETE /api/v1/reviews/:id
```

Rules:

- Authenticated CLIENT for creation.
- Completed order required.
- Ownership required.
- Prevent duplicate review for the same eligible order.
- Soft delete.
- Admin moderation supported.

Filtering:

```text
?serviceId=...
?clientId=...
?page=1&limit=10
```

---

# 45. Wishlist APIs

Base:

```text
/api/v1/wishlist
```

Endpoints:

```http
POST   /api/v1/wishlist
GET    /api/v1/wishlist
GET    /api/v1/wishlist/:id
DELETE /api/v1/wishlist/:id
```

Rules:

- Authenticated CLIENT only.
- Only active services can be saved.
- Prevent duplicate active wishlist records.
- Soft delete.

---

# 46. Consistent API Response

All successful responses should follow:

```json
{
  "success": true,
  "message": "Service retrieved successfully",
  "data": {}
}
```

Collections:

```json
{
  "success": true,
  "message": "Services retrieved successfully",
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 20,
    "totalPages": 2
  }
}
```

---

# 47. Error Response

Use a consistent structure.

Example:

```json
{
  "success": false,
  "message": "Validation failed",
  "error": {
    "code": "VALIDATION_ERROR",
    "fields": {
      "email": "Invalid email address"
    }
  }
}
```

Possible error codes:

```text
VALIDATION_ERROR
UNAUTHORIZED
FORBIDDEN
NOT_FOUND
CONFLICT
BAD_REQUEST
INTERNAL_SERVER_ERROR
```

Do not expose stack traces in production responses.

---

# 48. HTTP Status Codes

Use appropriate status codes.

```text
200 OK
201 CREATED
204 NO CONTENT
400 BAD REQUEST
401 UNAUTHORIZED
403 FORBIDDEN
404 NOT FOUND
409 CONFLICT
422 UNPROCESSABLE ENTITY
500 INTERNAL SERVER ERROR
```

Do not return `200` for every outcome.

---

# 49. Validation

Use Zod for request validation.

Validate:

- Body
- Params
- Query parameters where appropriate

Examples:

```text
Registration
Login
Service creation
Service update
Order creation
Order status update
Review creation
Category creation
```

Validation should occur before business logic.

---

# 50. Security

Implement:

- Helmet if appropriate
- CORS
- JWT verification
- bcrypt
- Input validation
- Reasonable rate limiting for auth endpoints
- No sensitive logging
- Environment-based secrets
- Generic auth errors
- Authorization checks
- Safe error handling

Do not expose:

- Password hashes
- JWT secrets
- Database credentials
- Internal stack traces

---

# 51. CORS

Configure CORS with an environment-based frontend origin.

Example:

```env
CLIENT_URL=http://localhost:3000
```

Production:

```env
CLIENT_URL=https://your-production-frontend.example
```

Do not use unrestricted CORS in production.

---

# 52. Environment Variables

`.env.example` should include:

```env
NODE_ENV=development
PORT=5000

DATABASE_URL=
DIRECT_URL=

JWT_ACCESS_SECRET=
JWT_ACCESS_EXPIRES_IN=15m

JWT_REFRESH_SECRET=
JWT_REFRESH_EXPIRES_IN=7d

CLIENT_URL=http://localhost:3000
```

Never commit `.env`.

---

# 53. Supabase + Prisma

Use Supabase PostgreSQL as the database provider.

Prisma connects to the Supabase PostgreSQL database.

The project should demonstrate:

```text
Supabase
   ↓
PostgreSQL
   ↓
Prisma
   ↓
Express
```

Use the appropriate pooled/direct connection strings according to the deployment environment and Prisma version.

Do not use Supabase client SDK as a replacement for Prisma in the backend.

Prisma is the required ORM.

---

# 54. Prisma Migration

Development workflow:

```bash
npx prisma migrate dev
```

Production migration:

```bash
npx prisma migrate deploy
```

Do not manually modify the production database schema without corresponding Prisma migrations.

---

# 55. Prisma Studio

The project must support:

```bash
npx prisma studio
```

The README should explain how to use it.

---

# 56. Seed Data

Provide development seed data.

Seed:

- Admin
- Seller accounts
- Client accounts
- Categories
- Example services
- Optional example completed order/review

Seed data is for development/demo only.

Never hardcode seed credentials into production logic.

Document development credentials separately and clearly.

---

# 57. Database Transactions

Use Prisma transactions where multiple writes must succeed together.

Required example:

```text
Create Order
 ├── Create Order
 └── Create OrderItems
```

If any operation fails, the entire transaction should roll back.

---

# 58. Index Strategy

Demonstrate meaningful indexes.

Examples:

```text
User:
email
role
isDeleted

Category:
slug
isDeleted

Service:
sellerId
categoryId
status
isDeleted
createdAt

Order:
clientId
sellerId
status
createdAt

Review:
serviceId
clientId
orderId

Wishlist:
userId
serviceId
```

Do not add indexes blindly.

Indexes should support actual query patterns.

---

# 59. Data Integrity

Use database constraints where appropriate:

- Unique email
- Unique category slug
- Valid relationships
- Appropriate foreign keys
- Required fields
- Enum constraints
- Appropriate unique constraints for wishlist/reviews

Application validation and database constraints should complement each other.

---

# 60. API Documentation

Use Swagger/OpenAPI.

Documentation must cover every public API.

Each endpoint should document:

```text
Endpoint
HTTP method
Authentication
Required role
Description
Path parameters
Query parameters
Request body
Success response
Error responses
Status codes
```

The Swagger UI should be accessible through a documented route, for example:

```text
/api/docs
```

---

# 61. API Versioning

Use:

```text
/api/v1
```

as the API prefix.

Examples:

```text
/api/v1/auth/login
/api/v1/services
/api/v1/orders
```

This makes future API evolution easier.

---

# 62. Health Check

Provide:

```http
GET /health
```

Example:

```json
{
  "success": true,
  "message": "GigFlow API is healthy",
  "data": {
    "status": "ok"
  }
}
```

This endpoint should not require authentication.

---

# 63. Graceful Startup

Server startup should:

1. Load environment configuration.
2. Validate required environment variables.
3. Initialize required services.
4. Start Express.
5. Log the server URL/port.

Handle startup failures clearly.

---

# 64. Graceful Shutdown

Handle signals such as:

```text
SIGTERM
SIGINT
```

Gracefully close:

- HTTP server
- Prisma connection

This is recommended for production deployments.

---

# 65. Logging

Use structured/simple useful logs.

Log:

- Server startup
- Server shutdown
- Important errors
- Request failures where useful

Do not log:

- Passwords
- JWT tokens
- Database credentials
- Sensitive personal information unnecessarily

---

# 66. API Security and Authorization Examples

## Client accessing another client's order

```text
GET /api/v1/orders/another-users-order
```

Result:

```text
403 FORBIDDEN
```

or `404` if deliberately hiding resource existence.

## Seller editing another seller's service

```text
PATCH /api/v1/services/not-my-service
```

Result:

```text
403 FORBIDDEN
```

## Client creating service

```text
POST /api/v1/services
```

Result:

```text
403 FORBIDDEN
```

## Seller completing another seller's order

```text
PATCH /api/v1/orders/order/status
```

Result:

```text
403 FORBIDDEN
```

---

# 67. Business Rules Summary

## Services

```text
Only SELLER creates services.
Only owner/admin updates services.
Only PUBLISHED + non-deleted services can be ordered.
```

## Orders

```text
Only CLIENT creates orders.
Order stores email + phone + requirements.
Backend calculates price.
One order belongs to one seller.
```

## Seller completion

```text
Only assigned seller/admin can complete.
Completion note required.
Completed orders cannot return to active states.
```

## Reviews

```text
Only CLIENT.
Only after COMPLETED.
Only own order.
One eligible review per order.
```

## Wishlist

```text
CLIENT only.
Active services only.
No duplicate active wishlist item.
```

## Admin

```text
ADMIN manages platform-level resources.
```

---

# 68. Order Communication Model

GigFlow is not implementing real-time chat in the initial version.

Instead, the order itself provides structured two-way communication:

### Client → Seller

```text
requirements
```

### Seller → Client

```text
completionNote
```

This should be clearly represented in API responses and frontend order details.

Do not build WebSockets or a chat system just for this feature.

The assignment does not require it.

---

# 69. Frontend Integration Contract

The frontend will consume:

```text
AUTH
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh
POST   /api/v1/auth/logout
GET    /api/v1/auth/me

USERS
GET    /api/v1/users
GET    /api/v1/users/:id
PATCH  /api/v1/users/:id
DELETE /api/v1/users/:id

CATEGORIES
POST   /api/v1/categories
GET    /api/v1/categories
GET    /api/v1/categories/:id
PATCH  /api/v1/categories/:id
DELETE /api/v1/categories/:id

SERVICES
POST   /api/v1/services
GET    /api/v1/services
GET    /api/v1/services/:id
PATCH  /api/v1/services/:id
DELETE /api/v1/services/:id

ORDERS
POST   /api/v1/orders
GET    /api/v1/orders
GET    /api/v1/orders/:id
PATCH  /api/v1/orders/:id/status
DELETE /api/v1/orders/:id

REVIEWS
POST   /api/v1/reviews
GET    /api/v1/reviews
GET    /api/v1/reviews/:id
PATCH  /api/v1/reviews/:id
DELETE /api/v1/reviews/:id

WISHLIST
POST   /api/v1/wishlist
GET    /api/v1/wishlist
GET    /api/v1/wishlist/:id
DELETE /api/v1/wishlist/:id

HEALTH
GET    /health

DOCS
GET    /api/docs
```

The frontend must not invent alternate endpoint structures.

---

# 70. Frontend Order Contract

The frontend order form must submit:

```json
{
  "items": [
    {
      "serviceId": "service-id",
      "quantity": 1
    }
  ],
  "email": "client@example.com",
  "phone": "+8801712345678",
  "requirements": "Detailed project instructions..."
}
```

The backend response should expose:

```text
order.id
order.email
order.phone
order.requirements
order.completionNote
order.status
order.totalAmount
order.items
order.createdAt
order.updatedAt
```

Sensitive unrelated user information should remain excluded.

---

# 71. Frontend Seller Completion Contract

The frontend seller dashboard must be able to send:

```json
{
  "status": "COMPLETED",
  "completionNote": "The requested work has been completed..."
}
```

The backend must reject:

```json
{
  "status": "COMPLETED"
}
```

when `completionNote` is missing.

---

# 72. Testing Strategy

Implement tests for critical business rules.

## Authentication

- Registration
- Duplicate email
- Login
- Invalid credentials
- Protected endpoint
- Token verification

## Authorization

- Client cannot create service
- Seller cannot edit another seller's service
- Client cannot view another client's order
- Seller cannot complete another seller's order
- Admin access

## Services

- Create
- Read
- Update
- Soft delete
- Search/filter

## Orders

- Valid order creation
- Invalid service
- Deleted service
- Unpublished service
- Price calculation
- Required email
- Required phone
- Required requirements
- Seller status update
- Required completion note
- Invalid status transition

## Reviews

- Completed order requirement
- Ownership
- Duplicate review
- Rating validation

## Wishlist

- Add
- Duplicate prevention
- Remove
- Soft delete behavior

---

# 73. API Test Examples

Use Postman or an equivalent API client.

Document examples for:

```text
Register
Login
Create service
Publish service
Browse services
Create order
View order
Complete order
Create review
Add wishlist
```

The README should explain the basic testing flow.

---

# 74. Deployment

Recommended architecture:

```text
Frontend
   ↓
Vercel

Backend
   ↓
Render / Railway / similar Node hosting

Database
   ↓
Supabase PostgreSQL
```

Production environment must contain:

```text
DATABASE_URL
JWT_ACCESS_SECRET
JWT_REFRESH_SECRET
CLIENT_URL
NODE_ENV
PORT
```

Do not commit production secrets.

---

# 75. Production Checklist

Before deployment:

- [ ] Environment variables configured
- [ ] Production database configured
- [ ] Prisma migrations deployed
- [ ] CORS restricted
- [ ] JWT secrets configured
- [ ] Error responses sanitized
- [ ] No secrets in Git
- [ ] Health endpoint works
- [ ] API docs available
- [ ] Frontend origin configured
- [ ] Seed data not accidentally treated as production credentials
- [ ] Build succeeds

---

# 76. README Requirements

Backend README must include:

## Project

```text
GigFlow — Freelance Service Marketplace
```

## Overview

Explain:

- What GigFlow is
- Who uses it
- Core order flow

## Tech Stack

List:

- Express
- TypeScript
- Prisma
- PostgreSQL/Supabase
- JWT
- bcrypt
- Zod
- Swagger

## Setup

Include:

```bash
npm install
```

Environment configuration.

## Prisma

Include:

```bash
npx prisma generate
npx prisma migrate dev
npx prisma studio
```

## Development

Include the development command.

## Production

Include build/start commands.

## API Documentation

Link/document Swagger route.

## API URL

Document the deployed API URL.

## Repository

Document GitHub repository.

---

# 77. Assignment Requirement Mapping

| Requirement | GigFlow Implementation |
|---|---|
| Express.js | Express REST API |
| TypeScript | Entire backend |
| PostgreSQL | Supabase PostgreSQL |
| Prisma ORM | Prisma Client + migrations |
| JWT | Access/refresh authentication |
| bcrypt | Password hashing |
| dotenv | Environment configuration |
| CORS | Frontend origin configuration |
| 4+ services | Users, Categories, Services, Orders, Reviews, Wishlist |
| 2+ enums | UserRole, ServiceStatus, OrderStatus |
| Relationships | User/Service/Category/Order/Review/Wishlist |
| Soft delete | `isDeleted` |
| Timestamps | `createdAt`, `updatedAt` |
| `@@map()` | Database table mappings |
| Registration | `/auth/register` |
| Login | `/auth/login` |
| CRUD | Major resource modules |
| Prisma Client | Yes |
| Prisma Migrate | Yes |
| Prisma Studio | Yes |
| Relations | Yes |
| Enums | Yes |
| Indexes | Meaningful query indexes |
| API docs | Swagger/OpenAPI |
| Frontend integration | Versioned REST API |
| Real-time CRUD UI | Mutation-safe API + frontend cache invalidation |

---

# 78. Definition of Done

The backend is complete only when all of the following are true.

## Project

- [ ] Express configured
- [ ] TypeScript configured
- [ ] Prisma configured
- [ ] Supabase PostgreSQL connected
- [ ] dotenv configured
- [ ] CORS configured
- [ ] Modular architecture implemented

## Database

- [ ] User model
- [ ] Category model
- [ ] Service model
- [ ] Order model
- [ ] OrderItem model
- [ ] Review model
- [ ] Wishlist model
- [ ] Relationships
- [ ] Enums
- [ ] Indexes
- [ ] Soft delete
- [ ] Timestamps
- [ ] `@@map()`
- [ ] Migrations
- [ ] Seed data

## Authentication

- [ ] Registration
- [ ] Login
- [ ] bcrypt
- [ ] JWT
- [ ] Refresh mechanism
- [ ] Logout
- [ ] `/me`
- [ ] Auth middleware
- [ ] Role authorization

## Services

- [ ] Create
- [ ] List
- [ ] Get by ID
- [ ] Update
- [ ] Soft delete
- [ ] Search
- [ ] Filtering
- [ ] Pagination
- [ ] Ownership checks

## Orders

- [ ] Create order
- [ ] Capture email
- [ ] Capture phone
- [ ] Capture requirements
- [ ] Price calculated server-side
- [ ] Order items
- [ ] Order ownership
- [ ] Order listing
- [ ] Order details
- [ ] Status lifecycle
- [ ] Seller completion note
- [ ] Completion note validation
- [ ] Cancellation rules
- [ ] Transactional creation

## Reviews

- [ ] Create
- [ ] Read
- [ ] Update
- [ ] Soft delete
- [ ] Completed-order validation
- [ ] Ownership validation
- [ ] Duplicate prevention

## Wishlist

- [ ] Add
- [ ] List
- [ ] Get
- [ ] Soft delete/remove
- [ ] Duplicate prevention

## API

- [ ] Consistent responses
- [ ] Consistent errors
- [ ] Correct status codes
- [ ] Validation
- [ ] Swagger
- [ ] `/health`
- [ ] `/api/v1`

## Security

- [ ] Passwords hashed
- [ ] Password hashes never returned
- [ ] JWT secrets protected
- [ ] Authorization enforced
- [ ] CORS restricted
- [ ] Auth rate limiting
- [ ] Input validation
- [ ] No sensitive logs

## Deployment

- [ ] Production build succeeds
- [ ] Migrations deploy successfully
- [ ] Live API available
- [ ] Health endpoint works
- [ ] Swagger available
- [ ] Frontend can connect
- [ ] README complete

---

# 79. Agent Implementation Rules

The backend development agent MUST follow these rules:

1. Treat this document as the backend source of truth.
2. The project name is **GigFlow**.
3. Do not rename the project without explicit approval.
4. Do not change the core stack.
5. Use TypeScript strictly.
6. Avoid `any`.
7. Use Prisma for database access.
8. Use Supabase PostgreSQL.
9. Keep controllers thin.
10. Put business logic in services.
11. Validate requests before business logic.
12. Use consistent response helpers.
13. Use centralized error handling.
14. Do not duplicate business logic.
15. Do not expose password hashes.
16. Do not trust frontend-provided prices.
17. Calculate order totals on the backend.
18. Preserve order contact information.
19. Require client requirements when creating an order.
20. Require seller completion note when completing an order.
21. Enforce valid order status transitions.
22. Enforce resource ownership.
23. Enforce roles on the backend.
24. Use soft deletion.
25. Do not physically delete business records during normal DELETE operations.
26. Use Prisma transactions where required.
27. Use meaningful indexes.
28. Do not create unnecessary indexes.
29. Do not invent undocumented endpoints.
30. Keep the API versioned under `/api/v1`.
31. Keep API responses consistent.
32. Document all endpoints.
33. Do not implement payment processing.
34. Do not implement real-time chat.
35. Do not implement WebSockets for normal CRUD.
36. Do not add unnecessary microservices.
37. Do not add Redis unless a future requirement actually needs it.
38. Do not add unnecessary queues or event buses.
39. Keep the system production-oriented but appropriately scoped for the assignment.
40. Test critical business rules before considering the backend complete.
41. Ensure the backend works independently before frontend integration.
42. Keep the frontend API contract stable.
43. Update Swagger and README when API contracts change.
44. Never silently change database behavior without updating Prisma migrations.
45. Prefer simple, maintainable solutions over premature abstractions.

---

# 80. Recommended Implementation Order

Implement the backend in this order:

```text
1. Project initialization
        ↓
2. TypeScript + Express setup
        ↓
3. Environment configuration
        ↓
4. Prisma + Supabase connection
        ↓
5. Prisma schema
        ↓
6. Initial migration
        ↓
7. Prisma seed
        ↓
8. Shared API/error utilities
        ↓
9. Authentication
        ↓
10. Auth middleware
        ↓
11. Role authorization
        ↓
12. User module
        ↓
13. Category module
        ↓
14. Service module
        ↓
15. Order + OrderItem module
        ↓
16. Client requirements/contact information
        ↓
17. Seller completion-note workflow
        ↓
18. Review module
        ↓
19. Wishlist module
        ↓
20. Pagination/search/filtering
        ↓
21. Swagger/OpenAPI
        ↓
22. Security hardening
        ↓
23. Testing
        ↓
24. Production configuration
        ↓
25. Deployment
        ↓
26. Frontend integration verification
```

---

# 81. Final Product Definition

GigFlow is a freelance marketplace where:

### Clients

```text
Register
   ↓
Browse services
   ↓
Search/filter
   ↓
Choose service
   ↓
Provide:
  - Email
  - Phone
  - Project requirements
   ↓
Place order
   ↓
Track order
   ↓
Read seller completion note
   ↓
Leave review
```

### Sellers

```text
Register
   ↓
Create service
   ↓
Publish service
   ↓
Receive orders
   ↓
Read client requirements
   ↓
Work on task
   ↓
Mark completed
   ↓
Provide completion note
```

### Admins

```text
Manage users
Manage categories
Manage services
Manage orders
Moderate reviews
```

The backend must support this complete workflow through a clean, secure, versioned REST API.

The system should demonstrate real-world backend engineering practices without becoming unnecessarily complex.

**The backend is considered successful when the frontend can build the entire GigFlow experience using only the documented API, with authentication, authorization, CRUD, order lifecycle, two-way order communication, and relational database behavior all working end-to-end.**
