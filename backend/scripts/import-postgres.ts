import fs from 'fs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

type Backup = {
  users: Array<Record<string, unknown>>;
  groups: Array<Record<string, unknown>>;
  members: Array<Record<string, unknown>>;
  assignments: Array<Record<string, unknown>>;
};

function revive<T extends Record<string, unknown>>(row: T, dates: string[]) {
  const copy = { ...row };
  for (const key of dates) {
    if (typeof copy[key] === 'string') {
      copy[key] = new Date(copy[key] as string);
    }
  }
  return copy;
}

async function main() {
  const backup = JSON.parse(fs.readFileSync('data-export/sqlite-backup.json', 'utf8')) as Backup;
  for (const user of backup.users) {
    const data = revive(user, ['createdAt', 'updatedAt']);
    await prisma.user.upsert({
      where: { id: data.id as string },
      update: {},
      create: data as never,
    });
  }
  for (const group of backup.groups) {
    const data = revive(group, ['createdAt', 'updatedAt']);
    await prisma.group.upsert({
      where: { id: data.id as string },
      update: {},
      create: data as never,
    });
  }
  for (const member of backup.members) {
    const data = revive(member, ['joinedAt']);
    await prisma.groupMember.upsert({
      where: { id: data.id as string },
      update: {},
      create: data as never,
    });
  }
  for (const assignment of backup.assignments) {
    const data = revive(assignment, ['createdAt']);
    await prisma.assignment.upsert({
      where: { id: data.id as string },
      update: {},
      create: data as never,
    });
  }
  console.log(
    `Importados ${backup.users.length} usuarios, ${backup.groups.length} grupos, ${backup.members.length} miembros, ${backup.assignments.length} asignaciones`,
  );
  await prisma.$disconnect();
}

main();
