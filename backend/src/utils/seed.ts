import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { prisma } from './prisma';

async function main() {
  console.log('🌱 Seeding database...');

  const password = await bcrypt.hash('Password123!', 10);

  const [admin, sales, warehouse, accounts] = await Promise.all([
    prisma.user.upsert({
      where: { email: 'admin@test.com' },
      update: {},
      create: { email: 'admin@test.com', password, name: 'Admin User', role: 'ADMIN' },
    }),
    prisma.user.upsert({
      where: { email: 'sales@test.com' },
      update: {},
      create: { email: 'sales@test.com', password, name: 'Sales User', role: 'SALES' },
    }),
    prisma.user.upsert({
      where: { email: 'warehouse@test.com' },
      update: {},
      create: { email: 'warehouse@test.com', password, name: 'Warehouse User', role: 'WAREHOUSE' },
    }),
    prisma.user.upsert({
      where: { email: 'accounts@test.com' },
      update: {},
      create: { email: 'accounts@test.com', password, name: 'Accounts User', role: 'ACCOUNTS' },
    }),
  ]);

  const productsData = [
    { name: 'Steel Rod 12mm', sku: 'SR-012', category: 'Construction', unitPrice: 450, currentStock: 500, minStockAlert: 50, location: 'A1' },
    { name: 'Cement Bag 50kg', sku: 'CB-050', category: 'Construction', unitPrice: 380, currentStock: 20, minStockAlert: 30, location: 'A2' },
    { name: 'PVC Pipe 4in', sku: 'PP-004', category: 'Plumbing', unitPrice: 220, currentStock: 150, minStockAlert: 25, location: 'B1' },
  ];

  for (const p of productsData) {
    await prisma.product.upsert({ where: { sku: p.sku }, update: {}, create: p });
  }

  const customer = await prisma.customer.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: 'Rajesh Traders',
      mobile: '9876543210',
      email: 'rajesh@traders.com',
      businessName: 'Rajesh Traders Pvt Ltd',
      type: 'WHOLESALE',
      address: 'Market Road, Pune',
      status: 'ACTIVE',
      createdById: sales.id,
    },
  });

  console.log('✅ Seed complete');
  console.log('   Admin:      admin@test.com / Password123!');
  console.log('   Sales:      sales@test.com / Password123!');
  console.log('   Warehouse:  warehouse@test.com / Password123!');
  console.log('   Accounts:   accounts@test.com / Password123!');
  console.log(`   Sample customer: ${customer.name} (id ${customer.id})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
