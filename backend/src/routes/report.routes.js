import express from 'express';
import prisma from '../config/db.js';
import { protect } from '../middleware/auth.js';
import { toCSV } from '../utils/csvExport.js';

const router = express.Router();

router.get('/sales-trend.csv', protect, async (req, res) => {
  const rows = await prisma.datasetRow.findMany();
  const data = rows.map((r) => r.rawData);
  const csv = toCSV(data);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="sales-trend.csv"');
  res.send(csv);
});

export default router;
