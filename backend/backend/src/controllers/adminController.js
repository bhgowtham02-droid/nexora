const bcrypt = require("bcryptjs");
const User = require("../models/user");

// Secure one-time Admin Setup
exports.createAdmin = async (req, res) => {
  try {
    // Verify private setup key
    const setupKey = req.headers["x-admin-setup-key"];

    if (
      !process.env.ADMIN_SETUP_KEY ||
      !setupKey ||
      setupKey !== process.env.ADMIN_SETUP_KEY
    ) {
      return res.status(403).json({
        success: false,
        message: "Invalid admin setup key."
      });
    }

    // Allow only the first admin account
    const existingAdmin = await User.findOne({
      role: "admin"
    });

    if (existingAdmin) {
      return res.status(403).json({
        success: false,
        message: "Admin setup has already been completed."
      });
    }

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email already exists."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "admin",
      employee: null,
      isActive: true
    });

    return res.status(201).json({
      success: true,
      message: "First admin account created successfully.",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });

  } catch (error) {
    console.error("Admin setup error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create admin account."
    });
  }
};