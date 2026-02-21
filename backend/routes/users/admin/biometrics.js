const express = require('express');
const router = express.Router();
const biometricController = require('../../../controller/biometricController');

// Base Route: /api/biometrics

// POST /api/biometrics/register
router.post('/register', biometricController.registerFingerprint);

// POST /api/biometrics/verify
router.post('/verify', biometricController.verifyFingerprint);

module.exports = router;