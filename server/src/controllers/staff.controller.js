const prisma = require('../utils/prisma');
const bcrypt = require('bcrypt');

// GET all staff in the same outlet
const getStaff = async (req, res, next) => {
  try {
    const { outletId } = req.user;
    const users = await prisma.user.findMany({
      where: { outletId },
      select: { id: true, name: true, email: true, role: true, createdAt: true }
    });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

// POST create a new staff member (Admin only)
const createStaff = async (req, res, next) => {
  try {
    if (req.user.role !== 'ADMIN' && req.user.role !== 'OWNER') {
      return res.status(403).json({ success: false, message: 'Hanya Admin/Owner yang bisa menambah pegawai.' });
    }

    const { name, email, password, role } = req.body;
    const { outletId } = req.user;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Nama, email, dan password wajib diisi.' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email sudah terdaftar.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, role: role || 'CASHIER', outletId },
      select: { id: true, name: true, email: true, role: true, createdAt: true }
    });

    res.status(201).json({ success: true, message: 'Pegawai berhasil ditambahkan.', data: user });
  } catch (error) {
    next(error);
  }
};

// DELETE a staff member (Admin only)
const deleteStaff = async (req, res, next) => {
  try {
    if (req.user.role !== 'ADMIN' && req.user.role !== 'OWNER') {
      return res.status(403).json({ success: false, message: 'Hanya Admin/Owner yang bisa menghapus pegawai.' });
    }

    const { id } = req.params;
    const { outletId } = req.user;

    // Prevent deleting yourself
    if (id === req.user.id) {
      return res.status(400).json({ success: false, message: 'Tidak bisa menghapus akun sendiri.' });
    }

    const user = await prisma.user.findFirst({ where: { id, outletId } });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Pegawai tidak ditemukan.' });
    }

    await prisma.user.delete({ where: { id } });
    res.json({ success: true, message: 'Pegawai berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStaff, createStaff, deleteStaff };
