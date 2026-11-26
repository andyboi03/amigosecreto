import { Router, Response } from 'express';
import { prisma } from '../db.js';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get my assignments (who I need to gift)
router.get('/my-assignments', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const assignments = await prisma.assignment.findMany({
      where: { giverId: req.userId },
      include: {
        receiver: {
          select: {
            id: true,
            name: true,
            username: true,
            giftRequest: true,
            giftLink: true,
            giftImage: true,
          },
        },
        group: {
          select: {
            id: true,
            name: true,
            budget: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(assignments);
  } catch (error) {
    console.error('Get my assignments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all assignments for a group (admin only)
router.get('/group/:groupId', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { groupId } = req.params;

    const assignments = await prisma.assignment.findMany({
      where: { groupId },
      include: {
        giver: {
          select: { id: true, name: true, username: true },
        },
        receiver: {
          select: { id: true, name: true, username: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(assignments);
  } catch (error) {
    console.error('Get group assignments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Generate assignments for a group (admin only)
router.post('/generate/:groupId', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { groupId } = req.params;
    const year = new Date().getFullYear();

    // Get group with members
    const group = await prisma.group.findUnique({
      where: { id: groupId },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    if (group.members.length < 2) {
      return res.status(400).json({ error: 'Group needs at least 2 members' });
    }

    // Check if assignments already exist for this year
    const existingAssignments = await prisma.assignment.findFirst({
      where: { groupId, year },
    });

    if (existingAssignments) {
      return res.status(400).json({ error: 'Assignments already generated for this year. Delete them first to regenerate.' });
    }

    // Create a derangement (permutation where no element appears in its original position)
    const memberIds = group.members.map(m => m.userId);
    
    // Fisher-Yates shuffle to randomize order
    const shuffled = [...memberIds];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    // Create assignments: each person gifts to the next in the shuffled order (circular)
    // This guarantees no self-assignments as long as there are 2+ members
    const assignmentsData = shuffled.map((giverId, index) => ({
      groupId,
      giverId,
      receiverId: shuffled[(index + 1) % shuffled.length],
      year,
    }));

    // Create all assignments in a transaction
    const assignments = await prisma.$transaction(
      assignmentsData.map(data => prisma.assignment.create({ data }))
    );

    // Mark group as having generated assignments
    await prisma.group.update({
      where: { id: groupId },
      data: { assignmentsGenerated: true },
    });

    res.status(201).json({
      message: `Successfully created ${assignments.length} assignments`,
      count: assignments.length,
    });
  } catch (error) {
    console.error('Generate assignments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete all assignments for a group (admin only)
router.delete('/group/:groupId', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { groupId } = req.params;
    const year = new Date().getFullYear();

    await prisma.assignment.deleteMany({
      where: { groupId, year },
    });

    await prisma.group.update({
      where: { id: groupId },
      data: { assignmentsGenerated: false },
    });

    res.json({ message: 'Assignments deleted successfully' });
  } catch (error) {
    console.error('Delete assignments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
