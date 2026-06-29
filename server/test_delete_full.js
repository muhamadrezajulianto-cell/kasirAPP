const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testFullDelete() {
  try {
    // 1. Create Outlet
    const outlet = await prisma.outlet.create({
      data: { name: 'Test Full Outlet' }
    });
    
    // 2. Create Category
    const category = await prisma.category.create({
      data: { name: 'Cat-' + Date.now() }
    });

    // 3. Create Product
    const product = await prisma.product.create({
      data: {
        name: 'Test Product',
        sku: 'SKU-' + Date.now(),
        price: 1000,
        categoryId: category.id,
        outletId: outlet.id
      }
    });

    // 4. Create User
    const user = await prisma.user.create({
      data: {
        name: 'Test User',
        email: 'test-' + Date.now() + '@test.com',
        password: 'pass',
        outletId: outlet.id
      }
    });

    // 5. Create Transaction
    const transaction = await prisma.transaction.create({
      data: {
        invoiceNumber: 'INV-' + Date.now(),
        paymentMethod: 'CASH',
        userId: user.id,
        outletId: outlet.id
      }
    });

    // 6. Create TransactionItem
    await prisma.transactionItem.create({
      data: {
        transactionId: transaction.id,
        productId: product.id,
        quantity: 1,
        price: 1000,
        subtotal: 1000
      }
    });

    console.log("Created full outlet. Now deleting...");

    const id = outlet.id;

    const transactions = await prisma.transaction.findMany({ where: { outletId: id }, select: { id: true } });
    const transactionIds = transactions.map(t => t.id);

    const products = await prisma.product.findMany({ where: { outletId: id }, select: { id: true } });
    const productIds = products.map(p => p.id);

    await prisma.$transaction([
      prisma.transactionItem.deleteMany({
        where: { transactionId: { in: transactionIds } }
      }),
      prisma.transaction.deleteMany({ where: { outletId: id } }),
      prisma.stockMovement.deleteMany({
        where: { productId: { in: productIds } }
      }),
      prisma.product.deleteMany({ where: { outletId: id } }),
      prisma.customer.deleteMany({ where: { outletId: id } }),
      prisma.setting.deleteMany({ where: { outletId: id } }),
      prisma.deviceKey.deleteMany({ where: { outletId: id } }),
      prisma.user.deleteMany({ where: { outletId: id } }),
      prisma.outlet.delete({ where: { id } })
    ]);

    console.log("Delete successful!");

  } catch (error) {
    console.error("Delete failed:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testFullDelete();
