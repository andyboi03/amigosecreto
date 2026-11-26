import fs from 'fs';
import path from 'path';

export const uploadsDir = path.resolve(process.cwd(), 'uploads');

export function ensureUploadsDir() {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
