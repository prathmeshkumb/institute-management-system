const mongoose = require('mongoose');

const InquirySchema = new mongoose.Schema({
  prn: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  gender: String,
  college: String,
  course: String,
  department: String,
  duration: String,
  address: String,
  mobile: String,
  email: String,
  inquiryDate: { type: Date, default: Date.now },
  status: { type: String, default: 'Pending' } // 'Pending' or 'Admitted'
});

module.exports = mongoose.model('Inquiry', InquirySchema);