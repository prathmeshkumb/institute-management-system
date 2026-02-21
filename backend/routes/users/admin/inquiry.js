const express = require('express');
const router = express.Router();
const inquiryController = require('../../../controller/inquiryController');

// Base Route: /api/inquiry

// POST /api/inquiry/add
router.post('/add', inquiryController.addInquiry);

// GET /api/inquiry/pending  <-- NEW ROUTE
router.get('/pending', inquiryController.getPendingInquiries);

// GET /api/inquiry/:prn (Search)
router.get('/:prn', inquiryController.getInquiryByPrn);

// DELETE /api/inquiry/delete/:id
router.delete('/delete/:id', inquiryController.deleteInquiry);

module.exports = router;