// const express = require('express');
// const router = express.Router();
// const studentController = require('../../../controller/studentController');

// // Base Route: /api/admission

// // POST /api/admission/approve
// // Note: We use studentController because approving creates a Student
// router.post('/approve', studentController.approveAdmission);

// module.exports = router;
const express = require('express');
const router = express.Router();
const admissionController = require('../../../controller/admissionController');

// POST /api/admission/approve
router.post('/approve', admissionController.approveAdmission);

module.exports = router;