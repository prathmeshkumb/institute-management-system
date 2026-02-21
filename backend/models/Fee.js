const mongoose = require('mongoose');

const FeeSchema = new mongoose.Schema({
  prn: { type: String, required: true },
  studentName: { type: String, required: true },
  course: String,
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  paymentMode: { type: String, required: true }, // Cash, UPI, Bank Transfer
  transactionId: { type: String, default: '' },  // Optional
  remarks: { type: String, default: '' }         // Optional
});

module.exports = mongoose.model('Fee', FeeSchema);