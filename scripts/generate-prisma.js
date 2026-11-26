const { execSync } = require('child_process');

if (!process.env.DATABASE_URL) {
  console.log('DATABASE_URL is not set; skipping prisma generate');
  process.exit(0);
}

execSync('npx prisma generate --schema=backend/prisma/schema.prisma', { stdio: 'inherit' });
