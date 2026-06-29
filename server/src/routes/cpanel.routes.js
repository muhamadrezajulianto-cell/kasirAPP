const express = require('express');
const router = express.Router();
const { getOutlets, createOutlet, generateKeyForOutlet, deleteKey, deleteOutlet } = require('../controllers/cpanel.controller');

// Middleware to verify Super Admin Key
const verifySuperAdmin = (req, res, next) => {
  const clientKey = req.headers['x-super-admin-key'];
  const serverKey = process.env.SUPER_ADMIN_KEY;
  
  if (!clientKey || clientKey !== serverKey) {
    return res.status(403).json({ success: false, message: 'Akses ditolak. Invalid Super Admin Key.' });
  }
  next();
};

router.get('/outlets', verifySuperAdmin, getOutlets);
router.post('/outlets', verifySuperAdmin, createOutlet);
router.post('/device-key', verifySuperAdmin, generateKeyForOutlet);
router.delete('/device-key/:id', verifySuperAdmin, deleteKey);
router.delete('/outlets/:id', verifySuperAdmin, deleteOutlet);

module.exports = router;
