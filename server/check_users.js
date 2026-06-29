const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  const users = await p.user.findMany({
    select: { id: true, name: true, email: true, role: true }
  });
  console.log(JSON.stringify(users, null, 2));

  const devices = await p.device.findMany().catch(() => []);
  console.log('DEVICES:', JSON.stringify(devices, null, 2));
}

main().finally(() => p.$disconnect());
