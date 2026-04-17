import express from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/db.js';
import { protect } from '../middleware/auth.js';
import { logActivity } from '../utils/logActivity.js';

const router = express.Router();

// Get current user profile
router.get('/me', protect, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, name: true, email: true, role: true, createdAt: true }
  });
  if (!user) return res.status(404).json({ message: 'User not found' });

  // Get dataset count
  const datasetCount = await prisma.dataset.count({ where: { uploadedBy: req.user.id } });
  
  res.json({ ...user, datasetCount });
});

// Update profile (name)
router.patch('/me', protect, async (req, res) => {
  const { name } = req.body;
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ message: 'Name must be at least 2 characters' });
  }

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { name: name.trim() },
    select: { id: true, name: true, email: true, role: true }
  });

  await logActivity(req.user.id, 'PROFILE_UPDATED', { field: 'name' });
  res.json(user);
});

// Change password
router.patch('/me/password', protect, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: 'New password must be at least 6 characters' });
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: req.user.id },
    data: { passwordHash }
  });

  await logActivity(req.user.id, 'PASSWORD_CHANGED', {});
  res.json({ message: 'Password updated successfully' });
});

export default router;
