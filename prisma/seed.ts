import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Prisma, type Category, ServiceStatus } from "../src/generated/prisma/client";

const connectionString = process.env["DIRECT_URL"] || process.env["DATABASE_URL"];

if (!connectionString) {
  console.error("DATABASE_URL (or DIRECT_URL) is not set. Cannot seed.");
  process.exit(1);
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const DEFAULT_PASSWORD = "Password@123";

const categoryData = [
  {
    name: "Web Development",
    slug: "web-development",
    description: "Websites, web apps, and front-end/back-end development.",
  },
  {
    name: "Graphic Design",
    slug: "graphic-design",
    description: "Logos, branding, and creative design assets.",
  },
  {
    name: "Writing & Translation",
    slug: "writing-translation",
    description: "Content writing, copywriting, and translations.",
  },
  {
    name: "Digital Marketing",
    slug: "digital-marketing",
    description: "SEO, social media, and performance marketing.",
  },
  {
    name: "Video & Animation",
    slug: "video-animation",
    description: "Video editing, motion graphics, and animation.",
  },
];

async function main() {
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@gigflow.test" },
    update: {},
    create: {
      name: "Platform Admin",
      email: "admin@gigflow.test",
      passwordHash,
      role: "ADMIN",
      bio: "GigFlow platform administrator.",
    },
  });

  const jane = await prisma.user.upsert({
    where: { email: "jane@seller.test" },
    update: {},
    create: {
      name: "Jane Doe",
      email: "jane@seller.test",
      passwordHash,
      role: "SELLER",
      bio: "Full-stack developer with 8 years of experience.",
    },
  });

  const mark = await prisma.user.upsert({
    where: { email: "mark@seller.test" },
    update: {},
    create: {
      name: "Mark Lee",
      email: "mark@seller.test",
      passwordHash,
      role: "SELLER",
      bio: "Brand designer focused on clean, modern identities.",
    },
  });

  const alex = await prisma.user.upsert({
    where: { email: "alex@client.test" },
    update: {},
    create: {
      name: "Alex Kim",
      email: "alex@client.test",
      passwordHash,
      role: "CLIENT",
      bio: "Startup founder looking for quality freelancers.",
    },
  });

  const sarah = await prisma.user.upsert({
    where: { email: "sarah@client.test" },
    update: {},
    create: {
      name: "Sarah Chen",
      email: "sarah@client.test",
      passwordHash,
      role: "CLIENT",
      bio: "Marketing lead.",
    },
  });

  const categories: Record<string, Category> = {};
  for (const cat of categoryData) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categories[cat.slug] = created;
  }

  const existingServices = await prisma.service.count();

  if (existingServices === 0) {
    const services = [
      {
        title: "Professional Website Development",
        slug: "professional-website-development",
        description:
          "A modern, responsive website tailored to your business goals, with clean code and SEO best practices.",
        price: new Prisma.Decimal("250.00"),
        deliveryDays: 7,
        status: "PUBLISHED",
        seller: jane,
        categorySlug: "web-development",
      },
      {
        title: "Landing Page Design",
        slug: "landing-page-design",
        description:
          "High-converting landing page built with performance and mobile-first design in mind.",
        price: new Prisma.Decimal("120.00"),
        deliveryDays: 3,
        status: "PUBLISHED",
        seller: jane,
        categorySlug: "web-development",
      },
      {
        title: "E-commerce Store Setup",
        slug: "ecommerce-store-setup",
        description:
          "Complete online store setup with product management, payments, and inventory.",
        price: new Prisma.Decimal("400.00"),
        deliveryDays: 14,
        status: "DRAFT",
        seller: jane,
        categorySlug: "web-development",
      },
      {
        title: "Logo & Brand Identity Design",
        slug: "logo-and-brand-identity",
        description:
          "A unique logo plus a mini brand kit: colors, typography, and usage guidelines.",
        price: new Prisma.Decimal("180.00"),
        deliveryDays: 5,
        status: "PUBLISHED",
        seller: mark,
        categorySlug: "graphic-design",
      },
      {
        title: "Social Media Graphics Pack",
        slug: "social-media-graphics-pack",
        description:
          "10 ready-to-post social media graphics tailored to your brand style.",
        price: new Prisma.Decimal("90.00"),
        deliveryDays: 4,
        status: "PUBLISHED",
        seller: mark,
        categorySlug: "graphic-design",
      },
    ];

    for (const s of services) {
      await prisma.service.create({
        data: {
          title: s.title,
          slug: s.slug,
          description: s.description,
          price: s.price,
          deliveryDays: s.deliveryDays,
          status: s.status as ServiceStatus,
          sellerId: s.seller.id,
          categoryId: categories[s.categorySlug].id,
        },
      });
    }

    console.log(`Seeded ${services.length} services.`);
  }

  const websiteService = await prisma.service.findUniqueOrThrow({
    where: { slug: "professional-website-development" },
  });
  const logoService = await prisma.service.findUniqueOrThrow({
    where: { slug: "logo-and-brand-identity" },
  });

  const existingOrders = await prisma.order.count();

  if (existingOrders === 0) {
    await prisma.order.create({
      data: {
        clientId: alex.id,
        sellerId: jane.id,
        email: alex.email,
        phone: "+1234567890",
        requirements:
          "I need a corporate website with 5 pages, a contact form, and blog integration.",
        totalAmount: websiteService.price,
        status: "IN_PROGRESS",
        items: {
          create: {
            serviceId: websiteService.id,
            quantity: 1,
            unitPrice: websiteService.price,
            subtotal: websiteService.price,
          },
        },
      },
    });

    const completedOrder = await prisma.order.create({
      data: {
        clientId: sarah.id,
        sellerId: mark.id,
        email: sarah.email,
        phone: "+0987654321",
        requirements: "I need a full brand identity for my new coffee shop.",
        totalAmount: logoService.price,
        status: "COMPLETED",
        completionNote: "Delivered logo kit with all source files.",
        items: {
          create: {
            serviceId: logoService.id,
            quantity: 1,
            unitPrice: logoService.price,
            subtotal: logoService.price,
          },
        },
      },
    });

    await prisma.review.create({
      data: {
        clientId: sarah.id,
        serviceId: logoService.id,
        orderId: completedOrder.id,
        rating: 5,
        comment: "Amazing work! The logo and brand kit exceeded my expectations.",
      },
    });

    console.log("Seeded 2 orders and 1 review.");
  }

  await prisma.wishlistItem.upsert({
    where: { userId_serviceId: { userId: alex.id, serviceId: logoService.id } },
    update: {},
    create: { userId: alex.id, serviceId: logoService.id },
  });

  console.log("Seed completed.");
  console.log("Seed accounts (password: " + DEFAULT_PASSWORD + "):");
  console.log(`  Admin:  ${admin.email}`);
  console.log(`  Seller: ${jane.email}`);
  console.log(`  Seller: ${mark.email}`);
  console.log(`  Client: ${alex.email}`);
  console.log(`  Client: ${sarah.email}`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
