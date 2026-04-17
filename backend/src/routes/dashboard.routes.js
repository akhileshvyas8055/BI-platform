import express from 'express';
import prisma from '../config/db.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  const dashboards = await prisma.dashboard.findMany({
    include: { widgets: true },
    orderBy: { createdAt: 'desc' }
  });
  res.json(dashboards);
});

router.post('/', protect, async (req, res) => {
  const { name, description } = req.body;
  const dashboard = await prisma.dashboard.create({
    data: {
      name,
      description,
      createdBy: req.user.id
    }
  });
  res.json(dashboard);
});

export default router;
