import fs from 'fs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const data = {
    users: await prisma.user.findMany(),
    groups: await prisma.group.findMany(),
    members: await prisma.groupMember.findMany(),
    assignments: await prisma.assignment.findMany(),
  };
  fs.mkdirSync('data-export', { recursive: true });
  fs.writeFileSync('data-export/sqlite-backup.json', JSON.stringify(data));
  console.log(
    `users ${data.users.length} groups ${data.groups.length} members ${data.members.length} assignments ${data.assignments.length}`,
  );
  await prisma.$disconnect();
}

main();
