import prisma from '../config/db.js';

export async function logActivity(userId, action, metadata = {}) {
  try {
    await prisma.activityLog.create({
      data: {
        userId,
        action,
        metadata,
      }
    });
  } catch (err) {
    console.error('Failed to log activity:', err.message);
  }
}
