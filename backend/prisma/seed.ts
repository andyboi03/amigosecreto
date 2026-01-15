import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: adminPassword,
      name: 'Admin User',
      isAdmin: true,
      giftRequest: 'Anything tech related!',
    },
  });

  // Create some test users
  const userPassword = await bcrypt.hash('user123', 10);
  
  const user1 = await prisma.user.upsert({
    where: { username: 'maria' },
    update: {},
    create: {
      username: 'maria',
      password: userPassword,
      name: 'María García',
      giftRequest: 'Books, candles, or cozy socks',
    },
  });

  const user2 = await prisma.user.upsert({
    where: { username: 'juan' },
    update: {},
    create: {
      username: 'juan',
      password: userPassword,
      name: 'Juan Pérez',
      giftRequest: 'Board games or puzzles',
    },
  });

  const user3 = await prisma.user.upsert({
    where: { username: 'ana' },
    update: {},
    create: {
      username: 'ana',
      password: userPassword,
      name: 'Ana Rodríguez',
      giftRequest: 'Art supplies or plants',
    },
  });

  // Create a test group
  const group = await prisma.group.upsert({
    where: { id: 'test-group-2024' },
    update: {},
    create: {
      id: 'test-group-2024',
      name: 'Navidad Oficina 2024',
      description: 'Intercambio anual de regalos',
      budget: 500,
      joinCode: 'NAV24X',
    },
  });

  // Add members to group
  const members = [admin, user1, user2, user3];
  for (const user of members) {
    await prisma.groupMember.upsert({
      where: { userId_groupId: { userId: user.id, groupId: group.id } },
      update: {},
      create: {
        userId: user.id,
        groupId: group.id,
      },
    });
  }

  console.log('✅ Database seeded successfully!');
  console.log('\n📋 Test accounts:');
  console.log('   Admin: admin / admin123');
  console.log('   User:  maria / user123');
  console.log('   User:  juan / user123');
  console.log('   User:  ana / user123');
  console.log('\n🎁 Test group code: NAV24X');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
