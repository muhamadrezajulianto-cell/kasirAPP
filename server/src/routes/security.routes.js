const express = require('express');
const router = express.Router();
const securityController = require('../controllers/security.controller');
const { authenticate } = require('../middleware/auth.middleware');

// Semua route butuh autentikasi
router.use(authenticate);

// Overview stats
router.get('/overview', securityController.getSecurityOverview);

// Device Keys
router.get('/device-keys', securityController.getDeviceKeys);
router.post('/device-keys', securityController.generateDeviceKey);
router.delete('/device-keys/:id', securityController.revokeDeviceKey);

// Password
router.put('/change-password', securityController.changePassword);

// Staff sessions
router.get('/sessions', securityController.getStaffSessions);

module.exports = router;
