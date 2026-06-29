const prisma = require('../utils/prisma');

const getAllProducts = async (req, res, next) => {
  try {
    const { outletId } = req.user;
    const products = await prisma.product.findMany({
      where: { outletId },
      include: { category: true }
    });
    res.json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const { name, sku, barcode, price, costPrice, stock, minStock, categoryId } = req.body;
    const { outletId } = req.user;

    const product = await prisma.product.create({
      data: {
        name,
        sku,
        barcode,
        price,
        costPrice,
        stock,
        minStock,
        categoryId,
        outletId
      }
    });

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, sku, barcode, price, costPrice, stock, minStock, categoryId } = req.body;

    const product = await prisma.product.update({
      where: { id },
      data: {
        name,
        sku,
        barcode,
        price,
        costPrice,
        stock,
        minStock,
        categoryId
      },
      include: { category: true }
    });

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Delete related records first to avoid foreign key constraint errors
    await prisma.$transaction([
      prisma.transactionItem.deleteMany({ where: { productId: id } }),
      prisma.stockMovement.deleteMany({ where: { productId: id } }),
      prisma.product.delete({ where: { id } })
    ]);
    
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct
};
