const prisma = require('../utils/prisma');

const getAllCustomers = async (req, res, next) => {
  try {
    const { outletId } = req.user;
    
    // Get all unique customers for this outlet with their stats
    const customers = await prisma.customer.findMany({
      where: { outletId },
      include: {
        transactions: {
          select: {
            payableAmount: true,
            createdAt: true
          }
        }
      }
    });

    const data = customers.map(c => {
      const totalSpent = c.transactions.reduce((sum, t) => sum + t.payableAmount, 0);
      const lastVisit = c.transactions.length > 0 
        ? c.transactions.sort((a, b) => b.createdAt - a.createdAt)[0].createdAt 
        : c.createdAt;

      return {
        id: c.id,
        name: c.name,
        totalTransactions: c.transactions.length,
        totalSpent,
        lastVisit
      };
    });

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getCustomerHistory = async (req, res, next) => {
  try {
    const { id } = req.params; // Changed from name to id
    const { outletId } = req.user;

    const transactions = await prisma.transaction.findMany({
      where: {
        outletId,
        customerId: id
      },
      include: {
        items: {
          include: { product: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const data = transactions.map(t => ({
      ...t,
      items: t.items.map(item => ({
        id: item.id,
        productName: item.product.name,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.subtotal,
        note: item.note
      }))
    }));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllCustomers,
  getCustomerHistory
};
