import express from 'express';
import prisma from '../config/db.js';
import { protect, authorize } from '../middleware/auth.js';
import { logActivity } from '../utils/logActivity.js';

const router = express.Router();

// Get all users (Admin only)
router.get('/', protect, authorize('ADMIN'), async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(users);
});

// Change user role (Admin only)
router.patch('/:id/role', protect, authorize('ADMIN'), async (req, res) => {
  const { role } = req.body;
  if (!['ADMIN', 'ANALYST', 'VIEWER'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }

  const userId = parseInt(req.params.id);
  const user = await prisma.user.update({
    where: { id: userId },
    data: { role },
    select: { id: true, name: true, email: true, role: true },
  });

  await logActivity(req.user.id, 'ROLE_CHANGE', { targetUser: user.name, newRole: role });
  res.json(user);
});

// Delete a user (Admin only, cannot delete self)
router.delete('/:id', protect, authorize('ADMIN'), async (req, res) => {
  const userId = parseInt(req.params.id);
  if (userId === req.user.id) {
    return res.status(400).json({ message: 'You cannot delete your own account' });
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return res.status(404).json({ message: 'User not found' });

  await prisma.user.delete({ where: { id: userId } });
  await logActivity(req.user.id, 'USER_DELETED', { deletedUser: user.name });
  res.json({ message: 'User deleted successfully' });
});

export default router;
