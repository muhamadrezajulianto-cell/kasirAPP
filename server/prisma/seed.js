const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding data (Idempotent)...');

  // 1. Upsert Outlet
  const outlet = await prisma.outlet.upsert({
    where: { id: 'default-outlet' }, // Using a fixed ID for seeding
    update: {},
    create: {
      id: 'default-outlet',
      name: 'Main Store - Jakarta',
      address: 'Jl. Sudirman No. 1',
      phone: '08123456789'
    }
  });

  // 2. Upsert Categories
  const food = await prisma.category.upsert({
    where: { name: 'Food' },
    update: {},
    create: { name: 'Food' }
  });

  const drink = await prisma.category.upsert({
    where: { name: 'Drink' },
    update: {},
    create: { name: 'Drink' }
  });

  // 3. Clean up other users and Upsert Primary Admin User
  await prisma.user.deleteMany({ where: { NOT: { email: 'admin@nexus.pos' } } });
  
  const hashedPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@nexus.pos' },
    update: {
      password: hashedPassword,
      role: 'ADMIN',
      outletId: outlet.id
    },
    create: {
      name: 'Nexus Admin',
      email: 'admin@nexus.pos',
      password: hashedPassword,
      role: 'ADMIN',
      outletId: outlet.id
    }
  });

  // 4. Upsert Products
  await prisma.product.upsert({
    where: { sku: 'F001' },
    update: {
      stock: 50,
      price: 5.99
    },
    create: {
      name: 'Classic Burger',
      sku: 'F001',
      barcode: '1001',
      price: 5.99,
      costPrice: 2.50,
      stock: 50,
      categoryId: food.id,
      outletId: outlet.id
    }
  });

  await prisma.product.upsert({
    where: { sku: 'D001' },
    update: {
      stock: 100,
      price: 3.50
    },
    create: {
      name: 'Iced Latte',
      sku: 'D001',
      barcode: '2001',
      price: 3.50,
      costPrice: 1.20,
      stock: 100,
      categoryId: drink.id,
      outletId: outlet.id
    }
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
