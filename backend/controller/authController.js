const User = require('../models/User');
const Student = require('../models/Student');
const bcrypt = require('bcryptjs');

// --- 1. REGISTER USER ---
exports.register = async (req, res) => {
  try {
    const { username, email, password, role, fullName } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Username already exists" });
    }

    // Hash the password (encrypt it)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      role: role || 'Student',
      fullName
    });

    await newUser.save();
    res.status(201).json({ success: true, message: "Registration Successful!" });

  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// --- 2. LOGIN USER ---
exports.login = async (req, res) => {
  try {
    const { username, password, role } = req.body;

    // Find user by username
    const user = await User.findOne({ username });
    if (!user)
         {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Check Role
    if (user.role !== role) {
      return res.status(403).json({ success: false, message: "Role mismatch! Please select correct role." });
    }

    // Check Password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid Credentials" });
    }

    // Success
    res.json({ 
      success: true, 
      message: "Login Successful", 
      user: { 
        id: user._id, 
        username: user.username, 
        role: user.role 
      } 
    });

  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// --- 3. FORGOT PASSWORD (MOCK) ---
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(404).json({ success: false, message: "Email not registered" });
    }

    // In a real app, you would use 'nodemailer' to send an email here.
    // For now, we just return success.
    res.json({ success: true, message: "Password reset link has been sent to your email." });

  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// --- 4. DIRECT PASSWORD RESET (NO EMAIL) ---
exports.resetPassword = async (req, res) => {
  try {
    const { username, email, newPassword } = req.body;

    // 1. Verify user exists with matching username AND email
    const user = await User.findOne({ username, email });
    if (!user) {
      return res.status(404).json({ success: false, message: "Invalid Username or Email combination." });
    }

    // 2. Hash the new password securely
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // 3. Update the user's password in the database
    user.password = hashedPassword;
    await user.save();

    res.json({ success: true, message: "Password reset successfully! You can now log in." });

  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};