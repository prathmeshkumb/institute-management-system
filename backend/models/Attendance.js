const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  date: { type: String, required: true },
  className: { type: String, default: 'All' }, // Optional grouping
  records: [{
    prn: { type: String, required: true }, // Changed from rollNumber
    studentName: String,
    college: { type: String, default: 'N/A' },
    status: { type: String, enum: ['Present', 'Absent'], default: 'Absent' }
  }]
});

module.exports = mongoose.model('Attendance', AttendanceSchema);