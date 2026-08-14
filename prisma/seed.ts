import "dotenv/config";
import prisma from "../src/lib/prisma";

async function main() {
  console.log("🌱 Starting seed...");

  // 1. Create Brands
  const brand1 = await prisma.brand.upsert({
    where: { slug: "toyota" },
    update: {},
    create: { name: "Toyota", slug: "toyota" },
  });

  const brand2 = await prisma.brand.upsert({
    where: { slug: "nissan" },
    update: {},
    create: { name: "Nissan", slug: "nissan" },
  });

  const brand3 = await prisma.brand.upsert({
    where: { slug: "denso" },
    update: {},
    create: { name: "Denso", slug: "denso" },
  });

  console.log("✅ Brands created:", {
    brand1: brand1.name,
    brand2: brand2.name,
    brand3: brand3.name,
  });

  // 2. Create Categories
  const cat1 = await prisma.category.upsert({
    where: { slug: "engines" },
    update: {},
    create: {
      name: "Engines & Parts",
      slug: "engines",
      description: "Engine components and full assemblies",
    },
  });

  const cat2 = await prisma.category.upsert({
    where: { slug: "ac-cooling" },
    update: {},
    create: {
      name: "AC & Cooling",
      slug: "ac-cooling",
      description: "Air conditioning compressors, radiators, and fans",
    },
  });

  const cat3 = await prisma.category.upsert({
    where: { slug: "suspension" },
    update: {},
    create: {
      name: "Suspension",
      slug: "suspension",
      description: "Suspension struts, shocks, and bushings",
    },
  });

  console.log("✅ Categories created:", {
    cat1: cat1.name,
    cat2: cat2.name,
    cat3: cat3.name,
  });

  // 3. Create Sample Products
  const product1 = await prisma.product.upsert({
    where: { slug: "high-performance-ac-compressor" },
    update: {},
    create: {
      name: "High Performance AC Compressor",
      slug: "high-performance-ac-compressor",
      sku: "MZ-001",
      description:
        "Premium quality AC compressor designed for optimal cooling performance in extreme conditions.",
      price: 45000,
      condition: "NEW",
      stockStatus: "IN_STOCK",
      categoryId: cat2.id,
      brandId: brand3.id,
    },
  });

  const product2 = await prisma.product.upsert({
    where: { slug: "premium-brake-pads" },
    update: {},
    create: {
      name: "Premium Brake Pads",
      slug: "premium-brake-pads",
      sku: "MZ-002",
      description:
        "High durability brake pads for safe stopping power on all road conditions.",
      price: 8500,
      condition: "NEW",
      stockStatus: "IN_STOCK",
      categoryId: cat1.id,
      brandId: brand1.id,
    },
  });

  const product3 = await prisma.product.upsert({
    where: { slug: "suspension-strut-assembly" },
    update: {},
    create: {
      name: "Suspension Strut Assembly",
      slug: "suspension-strut-assembly",
      sku: "MZ-003",
      description:
        "Complete suspension strut assembly for a smooth, controlled ride.",
      price: 22000,
      condition: "USED",
      stockStatus: "IN_STOCK",
      categoryId: cat3.id,
      brandId: brand2.id,
    },
  });

  console.log(
    "✅ Products created:",
    product1.name,
    product2.name,
    product3.name,
  );

  // 4. Seed settings
  await prisma.settings.upsert({
    where: { key: "whatsapp_number" },
    update: {},
    create: {
      key: "whatsapp_number",
      value: "254706563611",
      label: "WhatsApp Business Number",
    },
  });

  await prisma.settings.upsert({
    where: { key: "site_name" },
    update: {},
    create: {
      key: "site_name",
      value: "My Spare Zone",
      label: "Site Name",
    },
  });

  // 5. Create Admin User
  const bcrypt = require("bcryptjs");
  const passwordHash = await bcrypt.hash("password123", 10);
  await prisma.user.upsert({
    where: { email: "admin@mysparezone.co.ke" },
    update: { passwordHash },
    create: {
      email: "admin@mysparezone.co.ke",
      passwordHash,
      role: "ADMIN",
    },
  });
  console.log("✅ Admin user created (admin@mysparezone.co.ke / password123)");

  console.log("\n🎉 Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
