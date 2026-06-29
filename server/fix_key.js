const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function createKey() {
  const user = await prisma.user.findUnique({
    where: { email: 'admin@nexus.pos' }
  });

  if (!user) {
    console.log('User not found!');
    return;
  }

  let key = await prisma.deviceKey.findUnique({
    where: { key: 'KSR-TEST123' }
  });

  if (key) {
    await prisma.deviceKey.update({
      where: { id: key.id },
      data: { outletId: user.outletId, isUsed: false, deviceId: null }
    });
    console.log('Key KSR-TEST123 updated to match user outlet and reset.');
  } else {
    await prisma.deviceKey.create({
      data: {
        key: 'KSR-TEST123',
        outletId: user.outletId,
        isUsed: false
      }
    });
    console.log('Key KSR-TEST123 created successfully for the user outlet.');
  }
}

createKey()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
