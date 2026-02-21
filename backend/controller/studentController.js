const Student = require('../models/Student');
const Inquiry = require('../models/Inquiry');
const User = require('../models/User');
const Fee = require('../models/Fee');
const bcrypt = require('bcryptjs');

// Approve Admission (Logic moved here)
exports.approveAdmission = async (req, res) => {
  try {
    const { prn, feesTotal, feesPaid } = req.body;

    const inquiry = await Inquiry.findOne({ prn });
    if (!inquiry) return res.status(404).json({ success: false, message: "Inquiry not found" });

    const existingStudent = await Student.findOne({ prn });
    if (existingStudent) return res.status(400).json({ success: false, message: "Student already admitted." });

    // Ensure rollNumber is non-null. Prefer inquiry.prn; if missing, generate a unique fallback.
    const roll = inquiry.prn || (Date.now().toString() + Math.random().toString(36).slice(2,8));

    const newStudent = new Student({
      prn: inquiry.prn || '',
      name: inquiry.fullName,
      course: inquiry.course,
      department: inquiry.department,
      duration: inquiry.duration,
      address: inquiry.address,
      mobile: inquiry.mobile,
      email: inquiry.email,
      feesTotal: Number(feesTotal) || 0,
      feesPaid: Number(feesPaid) || 0,
      rollNumber: roll
    });

    await newStudent.save();

    // Create a portal user for the student (username = PRN)
    let generatedPassword = null;
    try {
      // Generate a simple random password (8 chars)
      generatedPassword = Math.random().toString(36).slice(-8);
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(generatedPassword, salt);

      // Only create user if not exists
      const existingUser = await User.findOne({ username: inquiry.prn });
      if (!existingUser) {
        const newUser = new User({
          username: inquiry.prn,
          email: inquiry.email || '',
          password: hashed,
          role: 'Student',
          fullName: inquiry.fullName
        });
        await newUser.save();
      }
    } catch (uerr) {
      // Log but don't block admission
      console.error('Failed to create student user:', uerr.message);
      generatedPassword = null;
    }

    inquiry.status = 'Admitted';
    await inquiry.save();

    res.json({ success: true, message: "Student Approved & Admitted Successfully!", password: generatedPassword });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getApprovedStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ admissionDate: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch students" });
  }
};

exports.getStudentByPrn = async (req, res) => {
  try {
    const student = await Student.findOne({ prn: req.params.prn });
    if (student) {
      res.json({ success: true, student });
    } else {
      const studentByRoll = await Student.findOne({ rollNumber: req.params.prn });
      if(studentByRoll) return res.json({ success: true, student: studentByRoll });
      res.status(404).json({ success: false, message: "Student not found" });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Student deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
