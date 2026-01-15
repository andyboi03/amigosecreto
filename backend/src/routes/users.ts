import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../index.js';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth.js';

const router = Router();

const updateGiftRequestSchema = z.object({
  giftRequest: z.string().max(1000),
});

// Get all users (admin only)
router.get('/', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        name: true,
        isAdmin: true,
        giftRequest: true,
        createdAt: true,
      },
      orderBy: { name: 'asc' },
    });

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update gift request (own profile)
router.patch('/gift-request', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { giftRequest } = updateGiftRequestSchema.parse(req.body);

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: { giftRequest },
      select: {
        id: true,
        username: true,
        name: true,
        isAdmin: true,
        giftRequest: true,
      },
    });

    res.json(user);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Update gift request error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Toggle admin status (admin only)
router.patch('/:id/admin', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { isAdmin } = req.body;

    // Prevent removing own admin status
    if (id === req.userId && !isAdmin) {
      return res.status(400).json({ error: 'Cannot remove your own admin status' });
    }

    const user = await prisma.user.update({
      where: { id },
      data: { isAdmin },
      select: {
        id: true,
        username: true,
        name: true,
        isAdmin: true,
      },
    });

    res.json(user);
  } catch (error) {
    console.error('Toggle admin error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete user (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Prevent deleting self
    if (id === req.userId) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    await prisma.user.delete({ where: { id } });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
