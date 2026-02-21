const express = require('express');
const router = express.Router();
const studentController = require('../../../controller/studentController');

// Base Route: /api/students

// GET /api/students/approved
router.get('/approved', studentController.getApprovedStudents);

// GET /api/students/:prn
router.get('/:prn', studentController.getStudentByPrn);

// DELETE /api/students/delete/:id
router.delete('/delete/:id', studentController.deleteStudent);

module.exports = router;