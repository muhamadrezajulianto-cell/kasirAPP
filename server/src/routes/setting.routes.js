const express = require('express');
const router = express.Router();
const { getSettings, updateSettings } = require('../controllers/setting.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/', authenticate, getSettings);
router.put('/', authenticate, updateSettings);

module.exports = router;
