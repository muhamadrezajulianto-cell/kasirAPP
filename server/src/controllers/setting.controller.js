const prisma = require('../utils/prisma');

const getSettings = async (req, res) => {
  try {
    const outletId = req.user.outletId; // Assuming authentication middleware sets req.user

    const settings = await prisma.setting.findMany({
      where: { outletId }
    });

    // Convert array of {key, value} to a single object map
    const settingsMap = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {});

    res.json({
      success: true,
      data: settingsMap
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil pengaturan.' });
  }
};

const updateSettings = async (req, res) => {
  try {
    const outletId = req.user.outletId;
    const updates = req.body; // e.g. { storeName: "Toko Utama", autoPrint: "true" }

    if (!updates || typeof updates !== 'object') {
      return res.status(400).json({ success: false, message: 'Data pengaturan tidak valid.' });
    }

    // Process all updates in a transaction
    const upserts = Object.keys(updates).map(key => {
      // Prisma UPSERT requires a unique where constraint.
      // Since we defined @@unique([outletId, key]), we can use it.
      return prisma.setting.upsert({
        where: {
          outletId_key: { outletId, key }
        },
        update: {
          value: String(updates[key])
        },
        create: {
          outletId,
          key,
          value: String(updates[key])
        }
      });
    });

    await prisma.$transaction(upserts);

    res.json({
      success: true,
      message: 'Pengaturan berhasil disimpan.'
    });
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ success: false, message: 'Gagal menyimpan pengaturan.' });
  }
};

module.exports = {
  getSettings,
  updateSettings
};
