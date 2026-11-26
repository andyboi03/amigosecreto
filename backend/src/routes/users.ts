import fs from 'fs';
import path from 'path';
import { Router, Response } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { prisma } from '../db.js';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth.js';
import { ensureUploadsDir, uploadsDir } from '../uploads.js';
import { removePublicImage, supabaseEnabled, uploadPublicImage } from '../storage.js';

const router = Router();

const publicUserSelect = {
  id: true,
  username: true,
  name: true,
  isAdmin: true,
  giftRequest: true,
  giftLink: true,
  giftImage: true,
} as const;

const updateGiftRequestSchema = z.object({
  giftRequest: z.string().max(1000),
  giftLink: z.string().max(2000).optional(),
});

const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (IMAGE_TYPES[file.mimetype]) {
      cb(null, true);
      return;
    }
    cb(new Error('Solo se aceptan imágenes jpg, png, webp o gif'));
  },
});

function removeStoredImage(giftImage: string | null) {
  if (!giftImage) return;
  const filename = path.basename(giftImage);
  const filePath = path.resolve(uploadsDir, filename);
  if (path.dirname(filePath) !== path.resolve(uploadsDir)) return;
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

function normalizeGiftLink(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const url = new URL(trimmed);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('El enlace debe ser una URL http o https');
  }
  return url.toString();
}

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
        giftLink: true,
        giftImage: true,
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
    const { giftRequest, giftLink } = updateGiftRequestSchema.parse(req.body);

    let nextLink: string | null | undefined;
    if (giftLink !== undefined) {
      try {
        nextLink = normalizeGiftLink(giftLink);
      } catch {
        return res.status(400).json({ error: 'El enlace debe ser una URL http o https' });
      }
    }

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: {
        giftRequest,
        ...(nextLink !== undefined ? { giftLink: nextLink } : {}),
      },
      select: publicUserSelect,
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

router.post('/gift-image', authenticateToken, (req: AuthRequest, res: Response) => {
  upload.single('image')(req, res, async (err) => {
    if (err) {
      const tooLarge = err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE';
      return res.status(400).json({
        error: tooLarge ? 'La foto no puede pasar de 2 MB' : 'Solo se aceptan imágenes jpg, png, webp o gif',
      });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Elige una imagen' });
    }

    try {
      const current = await prisma.user.findUnique({
        where: { id: req.userId },
        select: { giftImage: true },
      });
      const ext = IMAGE_TYPES[req.file.mimetype] || '.img';
      const filename = `${req.userId}${ext}`;
      let giftImage: string;
      if (supabaseEnabled()) {
        giftImage = await uploadPublicImage(filename, req.file.buffer, req.file.mimetype);
      } else {
        ensureUploadsDir();
        fs.writeFileSync(path.join(uploadsDir, filename), req.file.buffer);
        giftImage = `/api/uploads/${filename}`;
      }
      if (current?.giftImage && current.giftImage !== giftImage) {
        if (current.giftImage.startsWith('/api/uploads/')) {
          removeStoredImage(current.giftImage);
        } else {
          await removePublicImage(current.giftImage);
        }
      }

      const user = await prisma.user.update({
        where: { id: req.userId },
        data: { giftImage },
        select: publicUserSelect,
      });

      res.json(user);
    } catch (error) {
      console.error('Upload gift image error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
});

router.delete('/gift-image', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const current = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { giftImage: true },
    });
    if (current?.giftImage?.startsWith('/api/uploads/')) {
      removeStoredImage(current.giftImage);
    } else {
      await removePublicImage(current?.giftImage ?? null);
    }

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: { giftImage: null },
      select: publicUserSelect,
    });

    res.json(user);
  } catch (error) {
    console.error('Delete gift image error:', error);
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
