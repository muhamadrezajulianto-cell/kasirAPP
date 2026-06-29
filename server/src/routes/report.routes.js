const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/dashboard-stats', authenticate, reportController.getDashboardStats);

module.exports = router;
