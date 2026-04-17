import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('123456', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@example.com',
      passwordHash,
      role: 'ADMIN'
    }
  });

  const analyst = await prisma.user.upsert({
    where: { email: 'analyst@example.com' },
    update: {},
    create: {
      name: 'Analyst User',
      email: 'analyst@example.com',
      passwordHash,
      role: 'ANALYST'
    }
  });

  const dataset = await prisma.dataset.create({
    data: {
      name: 'Sales Demo Dataset',
      sourceType: 'seed',
      uploadedBy: admin.id,
      schemaInfo: {
        fields: ['month', 'revenue', 'orders', 'customers', 'region', 'category']
      }
    }
  });

  const rows = [
    { month: 'Jan', revenue: 120000, orders: 320, customers: 210, region: 'North', category: 'Electronics' },
    { month: 'Feb', revenue: 145000, orders: 360, customers: 240, region: 'West', category: 'Electronics' },
    { month: 'Mar', revenue: 138000, orders: 340, customers: 225, region: 'South', category: 'Fashion' },
    { month: 'Apr', revenue: 172000, orders: 410, customers: 280, region: 'West', category: 'Fashion' },
    { month: 'May', revenue: 165000, orders: 395, customers: 270, region: 'North', category: 'Home' },
    { month: 'Jun', revenue: 190000, orders: 450, customers: 310, region: 'East', category: 'Electronics' }
  ];

  for (const row of rows) {
    await prisma.datasetRow.create({
      data: {
        datasetId: dataset.id,
        rawData: row
      }
    });
  }

  await prisma.dashboard.create({
    data: {
      name: 'Executive Overview',
      description: 'Default dashboard',
      createdBy: analyst.id,
      isDefault: true,
      widgets: {
        create: [
          {
            widgetType: 'kpi',
            title: 'Revenue KPI',
            configJson: { metric: 'revenue' }
          },
          {
            widgetType: 'line',
            title: 'Revenue Trend',
            configJson: { x: 'month', y: 'revenue' }
          }
        ]
      }
    }
  });

  console.log('Seed completed');
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
