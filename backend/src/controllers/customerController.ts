import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { asyncHandler, AppError } from '../utils/errors';
import { AuthRequest } from '../middleware/auth';

const customerSchema = z.object({
  name: z.string().min(2),
  mobile: z.string().min(7),
  email: z.string().email().optional().or(z.literal('')).transform((v) => v || undefined),
  businessName: z.string().optional(),
  gstNumber: z.string().optional(),
  type: z.enum(['RETAIL', 'WHOLESALE', 'DISTRIBUTOR']).default('RETAIL'),
  address: z.string().min(3),
  status: z.enum(['LEAD', 'ACTIVE', 'INACTIVE']).default('LEAD'),
  followUpDate: z.coerce.date().optional(),
  notes: z.string().optional(),
});

const followUpSchema = z.object({
  note: z.string().min(1),
  nextDate: z.coerce.date().optional(),
});

// GET /customers?page=1&limit=10&search=xyz&status=LEAD
export const listCustomers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Number(req.query.limit) || 10);
  const search = (req.query.search as string) || '';
  const status = req.query.status as string | undefined;

  const where = {
    AND: [
      status ? { status: status as any } : {},
      search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' as const } },
              { mobile: { contains: search, mode: 'insensitive' as const } },
              { businessName: { contains: search, mode: 'insensitive' as const } },
              { email: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {},
    ],
  };

  const [items, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.customer.count({ where }),
  ]);

  res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: { followUps: { orderBy: { createdAt: 'desc' } } },
  });
  if (!customer) throw new AppError('Customer not found', 404);
  res.json(customer);
});

export const createCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = customerSchema.parse(req.body);
  const customer = await prisma.customer.create({
    data: { ...data, createdById: req.user!.id },
  });
  res.status(201).json(customer);
});

export const updateCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  const data = customerSchema.partial().parse(req.body);
  const customer = await prisma.customer.update({ where: { id }, data });
  res.json(customer);
});

export const deleteCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  await prisma.customer.delete({ where: { id } });
  res.status(204).send();
});

export const addFollowUp = asyncHandler(async (req: AuthRequest, res: Response) => {
  const customerId = Number(req.params.id);
  const data = followUpSchema.parse(req.body);

  const followUp = await prisma.followUp.create({
    data: { ...data, customerId, createdById: req.user!.id },
  });

  // Keep the customer's followUpDate in sync with the latest scheduled follow-up
  if (data.nextDate) {
    await prisma.customer.update({
      where: { id: customerId },
      data: { followUpDate: data.nextDate },
    });
  }

  res.status(201).json(followUp);
});
