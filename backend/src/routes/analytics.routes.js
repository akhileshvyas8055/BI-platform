import express from 'express';
import prisma from '../config/db.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const findVal = (obj, possibleKeys) => {
  if (!obj) return null;
  const keys = Object.keys(obj);
  for (const p of possibleKeys) {
    const found = keys.find(k => k.toLowerCase().trim().replace(/_/g, '') === p.toLowerCase());
    if (found) return obj[found];
  }
  return null;
};

router.get('/overview', protect, async (req, res) => {
  const rows = await prisma.datasetRow.findMany();
  const data = rows.map((r) => r.rawData);

  const totalRevenue = data.reduce((sum, row) => sum + Number(findVal(row, ['revenue', 'sales', 'amount', 'total', 'price']) || 0), 0);
  // Default to 1 order per row if no specific column is found
  const totalOrders = data.reduce((sum, row) => sum + Number(findVal(row, ['orders', 'quantity', 'qty', 'count']) || 1), 0);
  // Default to 1 customer per row if not found
  const totalCustomers = data.reduce((sum, row) => sum + Number(findVal(row, ['customers', 'users', 'clients', 'buyer']) || 1), 0);
  const avgOrderValue = totalOrders ? totalRevenue / totalOrders : 0;

  res.json({
    totalRevenue,
    totalOrders,
    totalCustomers,
    avgOrderValue
  });
});

router.get('/sales-trend', protect, async (req, res) => {
  const rows = await prisma.datasetRow.findMany();
  const data = rows.map((r) => r.rawData);
  res.json(data.map((row) => ({ 
    month: findVal(row, ['month', 'date', 'period', 'year', 'day', 'timestamp']) || 'Others', 
    revenue: findVal(row, ['revenue', 'sales', 'amount', 'total', 'price']) || 0, 
    orders: findVal(row, ['orders', 'quantity', 'qty']) || 1 
  })));
});

router.get('/region-sales', protect, async (req, res) => {
  const rows = await prisma.datasetRow.findMany();
  const data = rows.map((r) => r.rawData);
  const grouped = {};

  for (const row of data) {
    const region = findVal(row, ['region', 'country', 'city', 'state', 'location', 'zone']) || 'Uncategorized';
    grouped[region] = (grouped[region] || 0) + Number(findVal(row, ['revenue', 'sales', 'amount', 'total']) || 0);
  }

  res.json(Object.entries(grouped).map(([region, revenue]) => ({ region, revenue })));
});

router.get('/top-products', protect, async (req, res) => {
  const rows = await prisma.datasetRow.findMany();
  const data = rows.map((r) => r.rawData);
  const grouped = {};

  for (const row of data) {
    const product = findVal(row, ['product', 'item', 'name', 'title', 'category', 'brand']) || 'General Merch';
    grouped[product] = (grouped[product] || 0) + Number(findVal(row, ['revenue', 'sales', 'amount', 'total', 'price']) || 0);
  }

  const result = Object.entries(grouped)
    .map(([product, revenue]) => ({ product, revenue }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5); // top 5
    
  res.json(result);
});

export default router;
