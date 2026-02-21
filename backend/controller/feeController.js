const Fee = require('../models/Fee');
const Student = require('../models/Student');


exports.addFee = async (req, res) => {
  try {
    // 1. Create the Fee Record (Transaction Log)
    const newFee = new Fee(req.body);
    await newFee.save();
    
    // 2. Update the Student's Total Paid Amount
    // We search by PRN and increment ($inc) the feesPaid field
    const updatedStudent = await Student.findOneAndUpdate(
      { prn: req.body.prn },
      { $inc: { feesPaid: req.body.amount } },
      { new: true } // Return the updated document
    );

    if (!updatedStudent) {
      return res.status(404).json({ success: false, message: "Fee logged, but Student PRN not found to update balance." });
    }

    res.status(201).json({ success: true, message: "Fee Saved & Balance Updated!" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getFeeHistory = async (req, res) => {
  try {
    const fees = await Fee.find().sort({ date: -1 });
    res.json(fees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};