const express = require('express');
const cors = require('cors');
require('./db/conn'); // Connect to Database

// --- IMPORT ROUTE FILES ---
const inquiryRoutes = require('./routes/users/admin/inquiry');
const admissionRoutes = require('./routes/users/admin/admissions');
const studentRoutes = require('./routes/users/admin/students');
const feeRoutes = require('./routes/users/admin/fees');
const attendanceRoutes = require('./routes/users/admin/attendance');
const biometricRoutes = require('./routes/users/admin/biometrics');
const authRoutes = require('./routes/users/admin/auth');

const app = express();

// --- MIDDLEWARE ---
app.use(express.json());
app.use(cors());

// --- MOUNT ROUTES ---
// This connects the URL paths to the specific route files
app.use('/api/inquiry', inquiryRoutes);
app.use('/api/admission', admissionRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/biometrics', biometricRoutes);
app.use('/api/auth', authRoutes);

// --- TEST ROUTE ---
app.get('/', (req, res) => {
  res.send("🚀 Institute Management Server is Running (Modular Routes)!");
});

// --- START SERVER ---
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});