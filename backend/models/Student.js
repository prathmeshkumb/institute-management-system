const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
  prn: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  password: { type: String, default: '123456' }, // Default password
  college: { type: String },
  course: String,
  department: String,
  mobile: String,
  email: String,
  
  // Fee Details
  feesTotal: { type: Number, default: 0 },
  feesPaid: { type: Number, default: 0 },
  
  admissionDate: { type: Date, default: Date.now }
  //fingerprintTemplate: { type: String, default: null }
});

module.exports = mongoose.model('Student', StudentSchema);