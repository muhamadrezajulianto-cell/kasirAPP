const prisma = require('../utils/prisma');

const createTransaction = async (req, res, next) => {
  try {
    const { 
      items, 
      totalAmount, 
      discount, 
      tax, 
      payableAmount, 
      paidAmount, 
      changeAmount, 
      paymentMethod, 
      customerId,
      customerName 
    } = req.body;
    const { id: userId, outletId } = req.user;

    // Use transaction to ensure data integrity
    const result = await prisma.$transaction(async (tx) => {
      // 1. Generate Invoice Number (simple version)
      const date = new Date();
      const invoiceNumber = `INV-${date.getTime()}`;

      // 2. Handle Customer (Find or Create if customerName is provided)
      let finalCustomerId = customerId;
      if (!finalCustomerId && customerName && customerName !== 'Umum') {
        let customer = await tx.customer.findFirst({
          where: { name: customerName, outletId }
        });
        
        if (!customer) {
          customer = await tx.customer.create({
            data: { name: customerName, outletId }
          });
        }
        finalCustomerId = customer.id;
      }

      // 3. Create Transaction
      const transaction = await tx.transaction.create({
        data: {
          invoiceNumber,
          totalAmount,
          discount,
          tax,
          payableAmount,
          paidAmount,
          changeAmount,
          paymentMethod,
          userId,
          outletId,
          customerId: finalCustomerId,
          items: {
            create: items.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
              subtotal: item.subtotal,
              note: item.note
            }))
          }
        },
        include: { items: true }
      });

      // 3. Update Stock
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity
            }
          }
        });

        // 4. Record Stock Movement
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: 'OUT',
            quantity: item.quantity,
            note: `Transaction ${invoiceNumber}`
          }
        });
      }

      return transaction;
    });

    // Notify other clients via socket
    req.io.emit('new-transaction', result);

    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const getTransactions = async (req, res, next) => {
  try {
    const { outletId } = req.user;
    const transactions = await prisma.transaction.findMany({
      where: { outletId },
      include: { items: { include: { product: true } }, user: true, customer: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, data: transactions });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTransaction,
  getTransactions
};
