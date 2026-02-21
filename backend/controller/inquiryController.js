const Inquiry = require('../models/Inquiry');


// 1. Save New Inquiry
exports.addInquiry = async (req, res) => {
  try {
    const newInquiry = new Inquiry(req.body);
    await newInquiry.save();
    res.json({ success: true, message: "Inquiry Saved! PRN Generated." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// 2. Get All PENDING Inquiries (For Admission Dashboard)
exports.getPendingInquiries = async (req, res) => {
  try {
    // Filter by status: 'Pending' so admitted students don't show up again
    const pendingStudents = await Inquiry.find({ status: 'Pending' }).sort({ inquiryDate: -1 });
    res.json({ success: true, data: pendingStudents });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// 3. Get Inquiry by PRN (For Search)
exports.getInquiryByPrn = async (req, res) => {
  try {
    const inquiry = await Inquiry.findOne({ prn: req.params.prn });
    if (inquiry) {
      res.json({ success: true, data: inquiry });
    } else {
      res.json({ success: false, message: "PRN not found" });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 4. Delete Inquiry (Reject)
exports.deleteInquiry = async (req, res) => {
  try {
    await Inquiry.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Inquiry Deleted" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};