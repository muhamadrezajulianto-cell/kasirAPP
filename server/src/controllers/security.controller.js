const prisma = require('../utils/prisma');
const bcrypt = require('bcrypt');

// GET all device keys for the outlet
const getDeviceKeys = async (req, res, next) => {
  try {
    const { outletId } = req.user;
    const keys = await prisma.deviceKey.findMany({
      where: { outletId },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, data: keys });
  } catch (error) {
    next(error);
  }
};

// POST generate a new device key
const generateDeviceKey = async (req, res, next) => {
  try {
    const { outletId, role } = req.user;
    if (role !== 'ADMIN' && role !== 'OWNER') {
      return res.status(403).json({ success: false, message: 'Hanya Admin/Owner yang dapat membuat Kunci Perangkat.' });
    }

    const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newKey = `KSR-${randomStr}`;

    const deviceKey = await prisma.deviceKey.create({
      data: { key: newKey, outletId }
    });

    res.status(201).json({ success: true, message: 'Device Key berhasil dibuat', data: deviceKey });
  } catch (error) {
    next(error);
  }
};

// DELETE revoke/hapus device key
const revokeDeviceKey = async (req, res, next) => {
  try {
    const { outletId, role } = req.user;
    if (role !== 'ADMIN' && role !== 'OWNER') {
      return res.status(403).json({ success: false, message: 'Hanya Admin/Owner yang dapat menghapus Kunci Perangkat.' });
    }

    const { id } = req.params;
    const key = await prisma.deviceKey.findFirst({ where: { id, outletId } });
    if (!key) {
      return res.status(404).json({ success: false, message: 'Device Key tidak ditemukan.' });
    }

    await prisma.deviceKey.delete({ where: { id } });
    res.json({ success: true, message: 'Device Key berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
};

// POST ganti password
const changePassword = async (req, res, next) => {
  try {
    const { id } = req.user;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Password lama dan baru wajib diisi.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password baru minimal 6 karakter.' });
    }

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Password lama tidak cocok.' });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({ where: { id }, data: { password: hashed } });

    res.json({ success: true, message: 'Password berhasil diubah.' });
  } catch (error) {
    next(error);
  }
};

// GET staff list for the outlet (for session management display)
const getStaffSessions = async (req, res, next) => {
  try {
    const { outletId } = req.user;
    const users = await prisma.user.findMany({
      where: { outletId },
      select: { id: true, name: true, email: true, role: true, createdAt: true, updatedAt: true }
    });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

// GET overview security stats
const getSecurityOverview = async (req, res, next) => {
  try {
    const { outletId } = req.user;

    const [totalKeys, usedKeys, totalStaff] = await Promise.all([
      prisma.deviceKey.count({ where: { outletId } }),
      prisma.deviceKey.count({ where: { outletId, isUsed: true } }),
      prisma.user.count({ where: { outletId } }),
    ]);

    res.json({
      success: true,
      data: {
        totalKeys,
        usedKeys,
        unusedKeys: totalKeys - usedKeys,
        totalStaff,
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDeviceKeys,
  generateDeviceKey,
  revokeDeviceKey,
  changePassword,
  getStaffSessions,
  getSecurityOverview,
};
