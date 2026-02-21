const Student = require('../models/Student');

exports.registerFingerprint = async (req, res) => {
  try {
    const { prn, fingerprintTemplate } = req.body;
    const student = await Student.findOneAndUpdate(
      { prn: prn },
      { fingerprintTemplate },
      { new: true }
    );
    if (!student) return res.status(404).json({ success: false, message: "Student not found!" });
    res.json({ success: true, message: `Fingerprint registered for ${student.name}` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.verifyFingerprint = async (req, res) => {
  try {
    const { scannedTemplate } = req.body;
    const student = await Student.findOne({ fingerprintTemplate: scannedTemplate });
    if (student) {
      res.json({ success: true, found: true, student });
    } else {
      res.json({ success: true, found: false, message: "Fingerprint not registered." });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};