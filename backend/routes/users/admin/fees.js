const express = require('express');
const router = express.Router();
const feeController = require('../../../controller/feeController');

// Base Route: /api/fees

// POST /api/fees/add
router.post('/add', feeController.addFee);

// GET /api/fees/history
router.get('/history', feeController.getFeeHistory);

module.exports = router;