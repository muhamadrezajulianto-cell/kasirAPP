const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding demo data...');

  // Get outlet
  const outlet = await prisma.outlet.findFirst();
  if (!outlet) { console.log('❌ Outlet tidak ditemukan. Jalankan seed.js terlebih dahulu.'); return; }
  console.log(`✅ Outlet: ${outlet.name}`);

  // Categories
  const food  = await prisma.category.upsert({ where: { name: 'Makanan'  }, update: {}, create: { name: 'Makanan'  } });
  const drink = await prisma.category.upsert({ where: { name: 'Minuman' }, update: {}, create: { name: 'Minuman' } });
  const snack = await prisma.category.upsert({ where: { name: 'Snack'   }, update: {}, create: { name: 'Snack'   } });
  console.log('✅ Kategori dibuat');

  // Products
  const productData = [
    { name: 'Nasi Goreng Spesial', sku: 'MKN001', barcode: '8001', price: 18000, costPrice: 10000, stock: 50, categoryId: food.id },
    { name: 'Mie Ayam Bakso', sku: 'MKN002', barcode: '8002', price: 15000, costPrice: 8000, stock: 40, categoryId: food.id },
    { name: 'Ayam Bakar', sku: 'MKN003', barcode: '8003', price: 25000, costPrice: 14000, stock: 30, categoryId: food.id },
    { name: 'Es Teh Manis', sku: 'MNM001', barcode: '8004', price: 5000, costPrice: 2000, stock: 100, categoryId: drink.id },
    { name: 'Es Jeruk Segar', sku: 'MNM002', barcode: '8005', price: 7000, costPrice: 3000, stock: 80, categoryId: drink.id },
    { name: 'Jus Alpukat', sku: 'MNM003', barcode: '8006', price: 12000, costPrice: 6000, stock: 60, categoryId: drink.id },
    { name: 'Keripik Singkong', sku: 'SNK001', barcode: '8007', price: 8000, costPrice: 4000, stock: 3, categoryId: snack.id },
    { name: 'Makaroni Pedas', sku: 'SNK002', barcode: '8008', price: 6000, costPrice: 3000, stock: 2, categoryId: snack.id },
    { name: 'Roti Bakar Coklat', sku: 'MKN004', barcode: '8009', price: 10000, costPrice: 5500, stock: 25, categoryId: food.id },
    { name: 'Air Mineral', sku: 'MNM004', barcode: '8010', price: 3000, costPrice: 1500, stock: 150, categoryId: drink.id },
  ];

  const products = [];
  for (const p of productData) {
    const prod = await prisma.product.upsert({
      where: { sku: p.sku },
      update: { price: p.price, stock: p.stock, costPrice: p.costPrice },
      create: { ...p, outletId: outlet.id, minStock: 5 }
    });
    products.push(prod);
  }
  console.log(`✅ ${products.length} produk dibuat`);

  // Customers
  const customerData = [
    { name: 'Budi Santoso', email: 'budi@mail.com', phone: '081234567890', points: 120 },
    { name: 'Siti Rahayu', email: 'siti@mail.com', phone: '082345678901', points: 85 },
    { name: 'Ahmad Fauzi', email: 'ahmad@mail.com', phone: '083456789012', points: 210 },
    { name: 'Dewi Lestari', email: 'dewi@mail.com', phone: '084567890123', points: 50 },
    { name: 'Riko Pratama', phone: '085678901234', points: 30 },
  ];

  const customers = [];
  for (const c of customerData) {
    const existing = c.email ? await prisma.customer.findFirst({ where: { email: c.email } }) : null;
    if (!existing) {
      const cust = await prisma.customer.create({ data: { ...c, outletId: outlet.id } });
      customers.push(cust);
    } else {
      customers.push(existing);
    }
  }
  console.log(`✅ ${customers.length} pelanggan dibuat`);

  // Get admin user
  const adminUser = await prisma.user.findFirst({ where: { outletId: outlet.id, role: 'ADMIN' } });
  if (!adminUser) { console.log('❌ Admin user tidak ditemukan'); return; }

  // Transactions (last 14 days)
  const paymentMethods = ['Tunai', 'QRIS', 'Debit', 'Tunai', 'Tunai', 'QRIS'];
  let invoiceCount = await prisma.transaction.count() + 1;

  const now = new Date();
  for (let dayOffset = 13; dayOffset >= 0; dayOffset--) {
    const txDate = new Date(now);
    txDate.setDate(txDate.getDate() - dayOffset);

    const numTrx = Math.floor(Math.random() * 5) + 2; // 2-6 transaksi per hari

    for (let t = 0; t < numTrx; t++) {
      const txTime = new Date(txDate);
      txTime.setHours(8 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 60));

      // Pick 1-3 random products
      const numItems = Math.floor(Math.random() * 3) + 1;
      const shuffled = [...products].sort(() => 0.5 - Math.random()).slice(0, numItems);
      
      const items = shuffled.map(p => {
        const qty = Math.floor(Math.random() * 3) + 1;
        return { productId: p.id, quantity: qty, price: p.price, subtotal: p.price * qty };
      });

      const totalAmount = items.reduce((s, i) => s + i.subtotal, 0);
      const tax = Math.round(totalAmount * 0.1);
      const payableAmount = totalAmount + tax;
      const method = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
      const customer = Math.random() > 0.5 ? customers[Math.floor(Math.random() * customers.length)] : null;

      const invoiceNum = `INV-${String(invoiceCount).padStart(5, '0')}`;
      invoiceCount++;

      await prisma.transaction.create({
        data: {
          invoiceNumber: invoiceNum,
          totalAmount,
          discount: 0,
          tax,
          payableAmount,
          paidAmount: payableAmount + (method === 'Tunai' ? Math.ceil(payableAmount / 1000) * 1000 - payableAmount : 0),
          changeAmount: 0,
          paymentMethod: method,
          status: 'COMPLETED',
          userId: adminUser.id,
          outletId: outlet.id,
          customerId: customer?.id || null,
          createdAt: txTime,
          items: { create: items }
        }
      });
    }
  }

  const totalTrx = await prisma.transaction.count({ where: { outletId: outlet.id } });
  console.log(`✅ Total ${totalTrx} transaksi di database`);
  console.log('🎉 Selesai! Data demo berhasil dibuat.');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
