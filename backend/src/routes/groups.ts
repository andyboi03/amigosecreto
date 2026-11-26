import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth.js';

const router = Router();

const createGroupSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  budget: z.number().positive().optional(),
  joinCode: z.string().min(4).max(10).regex(/^[A-Z0-9]+$/).optional(),
});

const updateGroupSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  budget: z.number().positive().optional(),
  isActive: z.boolean().optional(),
});

const addMemberSchema = z.object({
  userId: z.string().uuid(),
});

// Groups the current user belongs to
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const groups = await prisma.group.findMany({
      where: {
        members: {
          some: { userId: req.userId },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, username: true },
            },
          },
        },
        _count: {
          select: { members: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(groups);
  } catch (error) {
    console.error('Get groups error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Every group (admin management only). Must stay above /:id.
router.get('/all', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const groups = await prisma.group.findMany({
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, username: true },
            },
          },
        },
        _count: {
          select: { members: true, assignments: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(groups);
  } catch (error) {
    console.error('Get all groups error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single group
router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const group = await prisma.group.findUnique({
      where: { id },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, username: true, giftRequest: true, giftLink: true, giftImage: true },
            },
          },
        },
      },
    });

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Check if user is member or admin
    const isMember = group.members.some(m => m.userId === req.userId);
    if (!isMember && !req.isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(group);
  } catch (error) {
    console.error('Get group error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Generate a random 6-character code
function generateJoinCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excluding confusing chars like 0,O,1,I
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Create group (any authenticated user can create)
router.post('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const data = createGroupSchema.parse(req.body);

    // Use custom code or generate one
    let joinCode = data.joinCode?.toUpperCase() || generateJoinCode();
    
    // Check if code already exists
    const existingWithCode = await prisma.group.findUnique({ where: { joinCode } });
    if (existingWithCode) {
      if (data.joinCode) {
        return res.status(400).json({ error: 'Este código ya está en uso' });
      }
      // If auto-generated, try again
      let attempts = 0;
      while (attempts < 10) {
        joinCode = generateJoinCode();
        const existing = await prisma.group.findUnique({ where: { joinCode } });
        if (!existing) break;
        attempts++;
      }
    }

    const group = await prisma.group.create({
      data: {
        name: data.name,
        description: data.description,
        budget: data.budget,
        joinCode,
      },
      include: {
        members: true,
        _count: {
          select: { members: true },
        },
      },
    });

    // Automatically add creator as a member
    await prisma.groupMember.create({
      data: { userId: req.userId!, groupId: group.id },
    });

    // Make the creator an admin if they aren't already
    if (!req.isAdmin) {
      await prisma.user.update({
        where: { id: req.userId },
        data: { isAdmin: true },
      });
    }

    res.status(201).json(group);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Create group error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Join group with code
router.post('/join/:code', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { code } = req.params;

    const group = await prisma.group.findUnique({
      where: { joinCode: code.toUpperCase() },
    });

    if (!group) {
      return res.status(404).json({ error: 'Código inválido o grupo no encontrado' });
    }

    // Check if already a member
    const existingMembership = await prisma.groupMember.findUnique({
      where: { userId_groupId: { userId: req.userId!, groupId: group.id } },
    });

    if (existingMembership) {
      return res.status(400).json({ error: 'Ya eres miembro de este grupo' });
    }

    // Check if assignments already generated
    if (group.assignmentsGenerated) {
      return res.status(400).json({ error: 'Este grupo ya realizó el sorteo, no puedes unirte' });
    }

    await prisma.groupMember.create({
      data: { userId: req.userId!, groupId: group.id },
    });

    res.json({ message: 'Te has unido al grupo exitosamente', groupId: group.id });
  } catch (error) {
    console.error('Join group error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update group (admin only)
router.patch('/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = updateGroupSchema.parse(req.body);

    const group = await prisma.group.update({
      where: { id },
      data,
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, username: true },
            },
          },
        },
        _count: {
          select: { members: true },
        },
      },
    });

    res.json(group);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Update group error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete group (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.group.delete({ where: { id } });

    res.json({ message: 'Group deleted successfully' });
  } catch (error) {
    console.error('Delete group error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add member to group (admin only)
router.post('/:id/members', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { userId } = addMemberSchema.parse(req.body);

    // Check if group exists
    const group = await prisma.group.findUnique({ where: { id } });
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Check if already a member
    const existingMembership = await prisma.groupMember.findUnique({
      where: { userId_groupId: { userId, groupId: id } },
    });

    if (existingMembership) {
      return res.status(400).json({ error: 'User is already a member' });
    }

    const member = await prisma.groupMember.create({
      data: { userId, groupId: id },
      include: {
        user: {
          select: { id: true, name: true, username: true },
        },
      },
    });

    res.status(201).json(member);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Add member error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Remove member from group (admin only)
router.delete('/:id/members/:userId', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id, userId } = req.params;

    await prisma.groupMember.delete({
      where: { userId_groupId: { userId, groupId: id } },
    });

    res.json({ message: 'Member removed successfully' });
  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
