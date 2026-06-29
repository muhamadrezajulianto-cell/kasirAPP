const prisma = require('../utils/prisma');
const bcrypt = require('bcrypt');
const { generateToken, generateRefreshToken } = require('../utils/jwt');

const login = async (req, res, next) => {
  try {
    const { email, password, name, deviceKey, deviceId } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email dan Password wajib diisi.' });
    }
    if (!deviceKey || !deviceId) {
      return res.status(400).json({ success: false, message: 'Kode Akses (Device Key) dan Device ID wajib diisi.' });
    }

    // 1. Validasi Device Key terlebih dahulu
    const keyRecord = await prisma.deviceKey.findUnique({
      where: { key: deviceKey }
    });

    if (!keyRecord) {
      return res.status(401).json({ success: false, message: 'Kode Akses (Device Key) tidak valid.' });
    }

    // Cek apakah key sudah dipakai di device lain
    if (keyRecord.isUsed && keyRecord.deviceId !== deviceId) {
      return res.status(401).json({ success: false, message: 'Kode Akses ini sudah digunakan di perangkat lain.' });
    }

    // 2. Cek apakah user sudah ada
    let user = await prisma.user.findUnique({
      where: { email },
      include: { outlet: true }
    });

    if (user) {
      // USER SUDAH ADA → Login biasa
      // Pastikan outlet-nya cocok dengan key
      if (keyRecord.outletId !== user.outletId) {
        return res.status(401).json({ success: false, message: 'Kode Akses tidak valid untuk toko ini.' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Password salah.' });
      }
    } else {
      // USER BELUM ADA → Auto Register dengan outlet dari Key
      if (password.length < 6) {
        return res.status(400).json({ success: false, message: 'Password minimal 6 karakter.' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      // Cek apakah sudah ada Admin di outlet ini
      const existingAdmin = await prisma.user.findFirst({
        where: { outletId: keyRecord.outletId, role: 'ADMIN' }
      });

      user = await prisma.user.create({
        data: {
          name: name || email.split('@')[0], // Gunakan nama jika ada, atau ambil dari email
          email,
          password: hashedPassword,
          role: existingAdmin ? 'CASHIER' : 'ADMIN', // User pertama jadi ADMIN, sisanya CASHIER
          outletId: keyRecord.outletId
        },
        include: { outlet: true }
      });
    }

    // 3. Tandai key sebagai sudah dipakai (jika belum)
    if (!keyRecord.isUsed) {
      await prisma.deviceKey.update({
        where: { id: keyRecord.id },
        data: { isUsed: true, deviceId: deviceId }
      });
    }

    // 4. Generate token
    const payload = { id: user.id, email: user.email, role: user.role, outletId: user.outletId };
    const token = generateToken(payload);
    const refreshToken = generateRefreshToken(payload);

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          outlet: user.outlet
        },
        token,
        refreshToken
      }
    });
  } catch (error) {
    next(error);
  }
};

const register = async (req, res, next) => {
  try {
    const { name, email, password, role, outletId } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role || 'CASHIER',
        outletId
      }
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: { id: user.id, name: user.name, email: user.email }
    });
  } catch (error) {
    next(error);
  }
};

const generateDeviceKey = async (req, res, next) => {
  try {
    const { outletId } = req.user; // Harus dari token JWT Admin
    if (req.user.role !== 'ADMIN' && req.user.role !== 'OWNER') {
      return res.status(403).json({ success: false, message: 'Hanya Admin/Owner yang dapat membuat Kunci Perangkat.' });
    }

    // Generate format KSR-XXXXX
    const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newKey = `KSR-${randomStr}`;

    const deviceKey = await prisma.deviceKey.create({
      data: {
        key: newKey,
        outletId: outletId
      }
    });

    res.status(201).json({
      success: true,
      message: 'Device Key berhasil dibuat',
      data: deviceKey
    });
  } catch (error) {
    next(error);
  }
};

const getDeviceKeys = async (req, res, next) => {
  try {
    const { outletId } = req.user;
    if (req.user.role !== 'ADMIN' && req.user.role !== 'OWNER') {
      return res.status(403).json({ success: false, message: 'Hanya Admin/Owner yang dapat melihat Kunci Perangkat.' });
    }
    const keys = await prisma.deviceKey.findMany({
      where: { outletId },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, data: keys });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  register,
  generateDeviceKey,
  getDeviceKeys
};
