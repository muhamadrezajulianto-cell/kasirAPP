const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const p = new PrismaClient();

async function main() {
  const newPassword = 'admin123';
  const hashed = await bcrypt.hash(newPassword, 10);

  // Reset password untuk semua user ADMIN
  const result = await p.user.updateMany({
    where: { role: 'ADMIN' },
    data: { password: hashed }
  });

  console.log(`Updated ${result.count} user(s)`);
  console.log('');
  console.log('=== LOGIN CREDENTIALS ===');
  
  const users = await p.user.findMany({ select: { name: true, email: true, role: true } });
  users.forEach(u => {
    console.log(`Name: ${u.name}`);
    console.log(`Email: ${u.email}`);
    console.log(`Password: ${newPassword}`);
    console.log('---');
  });
}

main().finally(() => p.$disconnect());
