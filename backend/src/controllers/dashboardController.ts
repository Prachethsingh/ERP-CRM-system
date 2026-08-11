import { Response } from 'express';
import { prisma } from '../utils/prisma';
import { asyncHandler } from '../utils/errors';
import { AuthRequest } from '../middleware/auth';

export const getStats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [
    totalCustomers,
    activeLeads,
    totalProducts,
    allProducts,
    pendingChallans,
    confirmedToday,
  ] = await Promise.all([
    prisma.customer.count(),
    prisma.customer.count({ where: { status: 'LEAD' } }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.findMany({ where: { isActive: true }, select: { currentStock: true, minStockAlert: true } }),
    prisma.challan.count({ where: { status: 'DRAFT' } }),
    prisma.challan.findMany({
      where: { status: 'CONFIRMED', updatedAt: { gte: startOfDay } },
      select: { totalAmount: true },
    }),
  ]);

  const lowStockProducts = allProducts.filter((p) => p.currentStock <= p.minStockAlert).length;
  const totalRevenueToday = confirmedToday.reduce((sum, c) => sum + Number(c.totalAmount), 0);

  res.json({
    totalCustomers,
    activeLeads,
    totalProducts,
    lowStockProducts,
    pendingChallans,
    confirmedChallansToday: confirmedToday.length,
    totalRevenueToday,
  });
});
