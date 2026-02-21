// const Student = require('../models/Student');
// const Inquiry = require('../models/Inquiry');
// const Fee = require('../models/Fee'); // <-- ADD THIS IMPORT
// const bcrypt = require('bcryptjs');

// exports.approveAdmission = async (req, res) => {
//   try {
//     const { prn, feesTotal, feesPaid, paymentMode } = req.body; // Ensure paymentMode is received

//     // 1. Find the Inquiry Data
//     const inquiry = await Inquiry.findOne({ prn });
//     if (!inquiry) return res.status(404).json({ message: "Inquiry not found" });

//     // 2. Generate Default Password (PRN hashed)
//     const salt = await bcrypt.genSalt(10);
//     const hashedPassword = await bcrypt.hash(prn.toString(), salt);

//     // 3. Create New Student Record
//     const newStudent = new Student({
//       prn: inquiry.prn,
//       name: inquiry.fullName,
//       course: inquiry.course,
//       department: inquiry.department,
//       mobile: inquiry.mobile,
//       email: inquiry.email,
//       feesTotal: feesTotal,
//       feesPaid: feesPaid, // Initial paid amount
//       password: hashedPassword 
//     });

//     await newStudent.save();

//     // 4. Update Inquiry Status
//     inquiry.status = 'Admitted';
//     await inquiry.save();

//     // -------------------------------------------------------------
//     // 5. NEW STEP: LOG THE INITIAL FEE IN THE FEE HISTORY
//     // -------------------------------------------------------------
//     if (feesPaid > 0) {
//       const initialFee = new Fee({
//         prn: inquiry.prn,
//         studentName: inquiry.fullName,
//         course: inquiry.course,
//         amount: feesPaid,
//         paymentMode: paymentMode || 'Cash', // Default to Cash if not provided
//         remarks: 'Initial Admission Fee' // Helps identify it later
//       });
//       await initialFee.save();
//     }
//     // -------------------------------------------------------------

//     res.json({ success: true, message: "Student Admitted & Initial Fee Logged!" });

//   } catch (err) {
//     res.status(500).json({ success: false, error: err.message });
//   }
// };

const Student = require('../models/Student');
const Inquiry = require('../models/Inquiry');
const Fee = require('../models/Fee'); // <-- 1. CRUCIAL: Import the Fee model
const bcrypt = require('bcryptjs');

exports.approveAdmission = async (req, res) => {
  try {
    const { prn, feesTotal, feesPaid, paymentMode } = req.body;

    // 1. Find the pending Inquiry
    const inquiry = await Inquiry.findOne({ prn });
    if (!inquiry) return res.status(404).json({ message: "Inquiry not found" });

    // 2. Hash the PRN to use as the default password for the student portal
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(prn.toString(), salt);

    // 3. Create the New Student Record
    const newStudent = new Student({
      prn: inquiry.prn,
      name: inquiry.fullName,
      college: inquiry.college,
      course: inquiry.course,
      department: inquiry.department,
      mobile: inquiry.mobile,
      email: inquiry.email,
      feesTotal: Number(feesTotal),
      feesPaid: Number(feesPaid), 
      password: hashedPassword 
    });

    await newStudent.save();

    // 4. Mark Inquiry as Admitted so it leaves the Pending list
    inquiry.status = 'Admitted';
    await inquiry.save();

    // -------------------------------------------------------------
    // 5. THE MAGIC STEP FOR THE DASHBOARD: LOG THE INITIAL FEE
    // -------------------------------------------------------------
    if (Number(feesPaid) > 0) {
      const initialFee = new Fee({
        prn: inquiry.prn,
        studentName: inquiry.fullName,
        course: inquiry.course,
        amount: Number(feesPaid),
        paymentMode: paymentMode || 'Cash', 
        remarks: 'Initial Admission Fee' 
      });
      await initialFee.save(); // This makes it show up on the Dashboard!
    }
    // -------------------------------------------------------------

    res.json({ success: true, message: "Student Admitted Successfully & Fee Recorded!" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
};