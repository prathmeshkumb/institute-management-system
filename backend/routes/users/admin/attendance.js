const express = require('express');
const router = express.Router();
const attendanceController = require('../../../controller/attendanceController');

// Base Route: /api/attendance

// POST /api/attendance/add
router.post('/add', attendanceController.addAttendance);

// GET /api/attendance/:date/:className
router.get('/:date/:className', attendanceController.getAttendance);

module.exports = router;