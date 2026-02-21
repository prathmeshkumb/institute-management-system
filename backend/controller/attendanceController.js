const Attendance = require('../models/Attendance');

exports.addAttendance = async (req, res) => {
  try {
    // Check if record exists for this date
    // (You can add className to query if you want to separate classes)
    const existing = await Attendance.findOne({ date: req.body.date });
    
    if (existing) {
      // Update existing record
      existing.records = req.body.records;
      await existing.save();
      res.json({ success: true, message: "Attendance Updated!" });
    } else {
      // Create new record
      const newAttendance = new Attendance(req.body);
      await newAttendance.save();
      res.status(201).json({ success: true, message: "Attendance Saved!" });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getAttendance = async (req, res) => {
  try {
    // Fetch by Date (ignoring className for now to simplify)
    const { date } = req.params;
    const record = await Attendance.findOne({ date });
    res.json(record || { records: [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};