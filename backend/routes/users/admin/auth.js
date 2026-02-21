const express = require('express');
const router = express.Router();
const authController = require('../../../controller/authController');

// Route: /api/auth/register
router.post('/register', authController.register);

// Route: /api/auth/login
router.post('/login', authController.login);

// Route: /api/auth/forgot-password
router.post('/forgot-password', authController.forgotPassword);

// Route: /api/auth/reset-password
router.post('/reset-password', authController.resetPassword);

module.exports = router;