const express = require('express');
const router = express.Router();
const { getStaff, createStaff, deleteStaff } = require('../controllers/staff.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/', authenticate, getStaff);
router.post('/', authenticate, createStaff);
router.delete('/:id', authenticate, deleteStaff);

module.exports = router;
