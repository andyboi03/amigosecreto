import fs from 'fs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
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
  const groups = await prisma.group.findMany({ orderBy: { name: 'asc' } });
  const members = await prisma.groupMember.findMany({
    include: { user: { select: { username: true, name: true } }, group: { select: { name: true } } },
  });
  const assignments = await prisma.assignment.findMany({
    include: {
      group: { select: { name: true } },
      giver: { select: { username: true, name: true } },
      receiver: { select: { username: true, name: true, giftRequest: true, giftLink: true, giftImage: true } },
    },
  });

  fs.mkdirSync('data-export', { recursive: true });
  fs.writeFileSync(
    'data-export/public-export.json',
    JSON.stringify({ users, groups, members, assignments }, null, 2),
  );

  const lines = ['nombre,usuario,lista,enlace,foto'];
  for (const user of users) {
    const cells = [user.name, user.username, user.giftRequest ?? '', user.giftLink ?? '', user.giftImage ?? ''];
    lines.push(cells.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','));
  }
  fs.writeFileSync('data-export/listas.csv', lines.join('\n'));
  console.log(`Exportadas ${users.length} personas, ${groups.length} grupos, ${assignments.length} asignaciones`);
  console.log('Archivos: data-export/public-export.json y data-export/listas.csv');
  await prisma.$disconnect();
}

main();
