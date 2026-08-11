import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { asyncHandler, AppError } from '../utils/errors';
import { AuthRequest } from '../middleware/auth';

const productSchema = z.object({
  name: z.string().min(2),
  sku: z.string().min(2),
  category: z.string().min(1),
  unitPrice: z.coerce.number().nonnegative(),
  currentStock: z.coerce.number().int().nonnegative().default(0),
  minStockAlert: z.coerce.number().int().nonnegative().default(0),
  location: z.string().optional(),
});

const movementSchema = z.object({
  quantity: z.coerce.number().int().positive(),
  type: z.enum(['IN', 'OUT']),
  reason: z.string().min(1),
});

// GET /products?page=1&limit=10&search=&category=&lowStock=true
export const listProducts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Number(req.query.limit) || 10);
  const search = (req.query.search as string) || '';
  const category = req.query.category as string | undefined;
  const lowStock = req.query.lowStock === 'true';

  const where: any = {
    AND: [
      { isActive: true },
      category ? { category } : {},
      search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { sku: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {},
    ],
  };

  let items = await prisma.product.findMany({
    where,
    skip: lowStock ? undefined : (page - 1) * limit,
    take: lowStock ? undefined : limit,
    orderBy: { name: 'asc' },
  });

  if (lowStock) {
    items = items.filter((p) => p.currentStock <= p.minStockAlert);
  }

  const total = await prisma.product.count({ where });

  res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  const product = await prisma.product.findUnique({
    where: { id },
    include: { stockMovements: { orderBy: { createdAt: 'desc' }, take: 50 } },
  });
  if (!product) throw new AppError('Product not found', 404);
  res.json(product);
});

export const createProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = productSchema.parse(req.body);
  const product = await prisma.product.create({ data });
  res.status(201).json(product);
});

export const updateProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  const data = productSchema.partial().parse(req.body);
  const product = await prisma.product.update({ where: { id }, data });
  res.json(product);
});

export const deleteProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  // Soft delete to preserve stock movement / challan history
  await prisma.product.update({ where: { id }, data: { isActive: false } });
  res.status(204).send();
});

// POST /products/:id/movements — manual stock adjustment (receiving stock, damage, correction)
export const addStockMovement = asyncHandler(async (req: AuthRequest, res: Response) => {
  const productId = Number(req.params.id);
  const { quantity, type, reason } = movementSchema.parse(req.body);

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new AppError('Product not found', 404);

  if (type === 'OUT' && product.currentStock < quantity) {
    throw new AppError(
      `Insufficient stock for ${product.name}: have ${product.currentStock}, requested ${quantity}`,
      400,
    );
  }

  const [movement] = await prisma.$transaction([
    prisma.stockMovement.create({
      data: { productId, quantity, type, reason, createdById: req.user!.id },
    }),
    prisma.product.update({
      where: { id: productId },
      data: {
        currentStock: { [type === 'IN' ? 'increment' : 'decrement']: quantity },
      },
    }),
  ]);

  res.status(201).json(movement);
});
