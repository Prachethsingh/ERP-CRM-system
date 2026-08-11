import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { asyncHandler, AppError } from '../utils/errors';
import { AuthRequest } from '../middleware/auth';

const itemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive(),
});

const challanSchema = z.object({
  customerId: z.number().int().positive(),
  items: z.array(itemSchema).min(1),
});

async function generateChallanNumber() {
  const last = await prisma.challan.findFirst({ orderBy: { id: 'desc' } });
  const next = last ? parseInt(last.challanNumber.split('-')[1], 10) + 1 : 1;
  return `CH-${String(next).padStart(6, '0')}`;
}

// GET /challans?page=1&limit=10&status=DRAFT&customerId=
export const listChallans = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Number(req.query.limit) || 10);
  const status = req.query.status as string | undefined;
  const customerId = req.query.customerId ? Number(req.query.customerId) : undefined;

  const where: any = {
    AND: [status ? { status } : {}, customerId ? { customerId } : {}],
  };

  const [items, total] = await Promise.all([
    prisma.challan.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { customer: { select: { id: true, name: true, businessName: true } }, items: true },
    }),
    prisma.challan.count({ where }),
  ]);

  res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getChallan = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  const challan = await prisma.challan.findUnique({
    where: { id },
    include: { customer: true, items: { include: { product: true } } },
  });
  if (!challan) throw new AppError('Challan not found', 404);
  res.json(challan);
});

// POST /challans — create as DRAFT. Snapshots product name/sku/price at creation time.
export const createChallan = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { customerId, items } = challanSchema.parse(req.body);

  const products = await prisma.product.findMany({
    where: { id: { in: items.map((i) => i.productId) } },
  });

  if (products.length !== items.length) {
    throw new AppError('One or more products not found', 404);
  }

  const challanNumber = await generateChallanNumber();
  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalAmount = items.reduce((sum, i) => {
    const product = products.find((p) => p.id === i.productId)!;
    return sum + Number(product.unitPrice) * i.quantity;
  }, 0);

  const challan = await prisma.challan.create({
    data: {
      challanNumber,
      customerId,
      totalQuantity,
      totalAmount,
      createdById: req.user!.id,
      items: {
        create: items.map((i) => {
          const product = products.find((p) => p.id === i.productId)!;
          return {
            productId: product.id,
            productName: product.name,
            sku: product.sku,
            quantity: i.quantity,
            unitPrice: product.unitPrice,
          };
        }),
      },
    },
    include: { items: true },
  });

  res.status(201).json(challan);
});

// POST /challans/:id/confirm — validates stock, then atomically reduces inventory
export const confirmChallan = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);

  const challan = await prisma.challan.findUnique({
    where: { id },
    include: { items: { include: { product: true } } },
  });
  if (!challan) throw new AppError('Challan not found', 404);
  if (challan.status !== 'DRAFT') {
    throw new AppError(`Only DRAFT challans can be confirmed (current status: ${challan.status})`, 400);
  }

  // Validate stock availability for every line item before mutating anything
  for (const item of challan.items) {
    if (item.product.currentStock < item.quantity) {
      throw new AppError(
        `Insufficient stock for ${item.product.name}: have ${item.product.currentStock}, need ${item.quantity}`,
        400,
      );
    }
  }

  // Atomically: decrement stock, log movements, mark challan CONFIRMED
  const result = await prisma.$transaction(async (tx) => {
    for (const item of challan.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { currentStock: { decrement: item.quantity } },
      });
      await tx.stockMovement.create({
        data: {
          productId: item.productId,
          quantity: item.quantity,
          type: 'OUT',
          reason: `Challan ${challan.challanNumber} confirmed`,
          createdById: req.user!.id,
        },
      });
    }
    return tx.challan.update({
      where: { id },
      data: { status: 'CONFIRMED' },
      include: { items: true, customer: true },
    });
  });

  res.json(result);
});

export const cancelChallan = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  const challan = await prisma.challan.findUnique({ where: { id } });
  if (!challan) throw new AppError('Challan not found', 404);
  if (challan.status === 'CANCELLED') {
    throw new AppError('Challan is already cancelled', 400);
  }

  const wasConfirmed = challan.status === 'CONFIRMED';

  const result = await prisma.$transaction(async (tx) => {
    // If stock was already deducted, restore it and log the reversal
    if (wasConfirmed) {
      const items = await tx.challanItem.findMany({ where: { challanId: id } });
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { currentStock: { increment: item.quantity } },
        });
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            quantity: item.quantity,
            type: 'IN',
            reason: `Challan ${challan.challanNumber} cancelled - stock restored`,
            createdById: req.user!.id,
          },
        });
      }
    }
    return tx.challan.update({ where: { id }, data: { status: 'CANCELLED' } });
  });

  res.json(result);
});
