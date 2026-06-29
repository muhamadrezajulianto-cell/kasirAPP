const prisma = require('../utils/prisma');

const getDashboardStats = async (req, res, next) => {
  try {
    const { outletId } = req.user;
    const { startDate, endDate } = req.query;

    // Default to last 30 days if no date provided
    let start = new Date();
    start.setDate(start.getDate() - 30);
    start.setHours(0, 0, 0, 0);

    let end = new Date();
    end.setHours(23, 59, 59, 999);

    if (startDate) {
      start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
    }
    if (endDate) {
      end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
    }

    const dateFilter = {
      createdAt: { gte: start, lte: end }
    };

    // 1. Transactions & Revenue
    const transactions = await prisma.transaction.findMany({
      where: { outletId, status: 'COMPLETED', ...dateFilter },
      include: { items: { include: { product: { include: { category: true } } } }, user: true }
    });

    let totalRevenue = 0;
    let totalCost = 0;

    const paymentMethodsMap = {};
    const categoriesMap = {};
    const productSalesMap = {};

    transactions.forEach(trx => {
      totalRevenue += trx.payableAmount;
      
      // Payment Methods
      const pm = trx.paymentMethod || 'Tunai';
      paymentMethodsMap[pm] = (paymentMethodsMap[pm] || 0) + trx.payableAmount;

      trx.items.forEach(item => {
        const cost = item.product?.costPrice || 0;
        totalCost += (cost * item.quantity);

        // Categories
        const catName = item.product?.category?.name || 'Uncategorized';
        categoriesMap[catName] = (categoriesMap[catName] || 0) + item.subtotal;

        // Top Products
        const prodId = item.productId;
        if (!productSalesMap[prodId]) {
          productSalesMap[prodId] = {
            name: item.product?.name || 'Unknown',
            category: catName,
            sold: 0,
            revenue: 0
          };
        }
        productSalesMap[prodId].sold += item.quantity;
        productSalesMap[prodId].revenue += item.subtotal;
      });
    });

    const totalProfit = totalRevenue - totalCost;
    const totalTrx = transactions.length;
    const averageTrx = totalTrx > 0 ? Math.round(totalRevenue / totalTrx) : 0;

    // 2. Format Doughnut Charts
    const paymentChartData = Object.entries(paymentMethodsMap).map(([label, value]) => ({
      label, value, percentage: totalRevenue > 0 ? ((value / totalRevenue) * 100).toFixed(1) : 0
    }));

    const categoryChartData = Object.entries(categoriesMap).map(([label, value]) => ({
      label, value, percentage: totalRevenue > 0 ? ((value / totalRevenue) * 100).toFixed(1) : 0
    }));

    // 3. Top Products
    const bestSellers = Object.values(productSalesMap)
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 5);

    // 4. Daily Summary & Trend
    const dailyMap = {};
    
    // Initialize days
    const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    for (let i = 0; i <= diffDays; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      const dateString = d.toISOString().split('T')[0];
      dailyMap[dateString] = {
        date: dateString,
        displayDate: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
        revenue: 0,
        transactions: 0,
        profit: 0,
        cost: 0
      };
    }

    transactions.forEach(trx => {
      const dateString = new Date(trx.createdAt).toISOString().split('T')[0];
      if (dailyMap[dateString]) {
        dailyMap[dateString].revenue += trx.payableAmount;
        dailyMap[dateString].transactions += 1;
        
        let trxCost = 0;
        trx.items.forEach(item => {
          trxCost += ((item.product?.costPrice || 0) * item.quantity);
        });
        dailyMap[dateString].cost += trxCost;
        dailyMap[dateString].profit += (trx.payableAmount - trxCost);
      }
    });

    const dailySummaryRaw = Object.values(dailyMap);
    
    // Format daily summary for table
    const dailySummary = dailySummaryRaw.map(d => ({
      date: d.displayDate,
      revenue: d.revenue,
      transactions: d.transactions,
      average: d.transactions > 0 ? Math.round(d.revenue / d.transactions) : 0,
      profit: d.profit
    })).reverse(); // Newest first for table

    const trend = dailySummaryRaw.map(d => ({
      day: d.displayDate,
      total: d.revenue
    }));

    // 5. Recent Transactions
    const recentTransactionsRaw = await prisma.transaction.findMany({
      where: { outletId, status: 'COMPLETED' },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { user: { select: { name: true } } }
    });

    const recentTransactions = recentTransactionsRaw.map(t => ({
      invoiceNumber: t.invoiceNumber,
      time: new Date(t.createdAt).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
      cashier: t.user?.name || 'Unknown',
      total: t.payableAmount,
      method: t.paymentMethod,
      status: t.status
    }));

    res.json({
      success: true,
      data: {
        metrics: {
          revenue: totalRevenue,
          transactions: totalTrx,
          profit: totalProfit,
          average: averageTrx
        },
        paymentChart: paymentChartData,
        categoryChart: categoryChartData,
        bestSellers,
        dailySummary,
        trend,
        recentTransactions
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats
};
