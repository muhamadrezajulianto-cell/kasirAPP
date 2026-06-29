const prisma = require('../utils/prisma');

// GET all outlets/stores
const getOutlets = async (req, res, next) => {
  try {
    const outlets = await prisma.outlet.findMany({
      include: {
        users: {
          select: { name: true, email: true, role: true }
        },
        deviceKeys: true,
        _count: { select: { users: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, data: outlets });
  } catch (error) {
    next(error);
  }
};

// POST create a new outlet (store) only
const createOutlet = async (req, res, next) => {
  try {
    const { outletName, address, phone } = req.body;

    if (!outletName) {
      return res.status(400).json({ success: false, message: 'Nama Toko wajib diisi.' });
    }

    const newOutlet = await prisma.outlet.create({
      data: {
        name: outletName,
        address,
        phone
      }
    });

    res.status(201).json({ success: true, message: 'Toko berhasil ditambahkan.', data: newOutlet });
  } catch (error) {
    next(error);
  }
};

// POST generate a new device key for a specific outlet
const generateKeyForOutlet = async (req, res, next) => {
  try {
    const { outletId } = req.body;
    if (!outletId) {
      return res.status(400).json({ success: false, message: 'ID Toko (Outlet) diperlukan.' });
    }

    const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newKey = `KSR-${randomStr}`;

    const deviceKey = await prisma.deviceKey.create({
      data: {
        key: newKey,
        outletId: outletId
      }
    });

    res.status(201).json({
      success: true,
      message: 'Device Key berhasil dibuat',
      data: deviceKey
    });
  } catch (error) {
    next(error);
  }
};

// DELETE a device key
const deleteKey = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.deviceKey.delete({ where: { id } });
    res.json({ success: true, message: 'Device Key berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
};

// DELETE an outlet and ALL its related data
const deleteOutlet = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Fetch related IDs first because SQLite doesn't support relation filters in deleteMany
    const transactions = await prisma.transaction.findMany({ where: { outletId: id }, select: { id: true } });
    const transactionIds = transactions.map(t => t.id);

    const products = await prisma.product.findMany({ where: { outletId: id }, select: { id: true } });
    const productIds = products.map(p => p.id);

    // Delete in correct order to respect foreign keys
    await prisma.$transaction([
      // 1. Delete transaction items
      prisma.transactionItem.deleteMany({
        where: { transactionId: { in: transactionIds } }
      }),
      // 2. Delete transactions
      prisma.transaction.deleteMany({ where: { outletId: id } }),
      // 3. Delete stock movements
      prisma.stockMovement.deleteMany({
        where: { productId: { in: productIds } }
      }),
      // 4. Delete products
      prisma.product.deleteMany({ where: { outletId: id } }),
      // 5. Delete customers
      prisma.customer.deleteMany({ where: { outletId: id } }),
      // 6. Delete settings
      prisma.setting.deleteMany({ where: { outletId: id } }),
      // 7. Delete device keys
      prisma.deviceKey.deleteMany({ where: { outletId: id } }),
      // 8. Delete users
      prisma.user.deleteMany({ where: { outletId: id } }),
      // 9. Delete the outlet itself
      prisma.outlet.delete({ where: { id } })
    ]);

    res.json({ success: true, message: 'Toko dan semua datanya berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOutlets,
  createOutlet,
  generateKeyForOutlet,
  deleteKey,
  deleteOutlet
};
