
const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
  {
    company: {
      name: {
        type: String,
        default: "NEXORA Technologies",
        trim: true
      },
      email: {
        type: String,
        default: "admin@nexora.com",
        trim: true,
        lowercase: true
      },
      phone: {
        type: String,
        default: "",
        trim: true
      },
      address: {
        type: String,
        default: "",
        trim: true
      },
      website: {
        type: String,
        default: "",
        trim: true
      },
      timezone: {
        type: String,
        default: "Asia/Kolkata"
      }
    },

    notifications: {
      email: { type: Boolean, default: true },
      leave: { type: Boolean, default: true },
      attendance: { type: Boolean, default: true },
      payroll: { type: Boolean, default: false },
      performance: { type: Boolean, default: true }
    },

    preferences: {
      language: {
        type: String,
        enum: ["English", "Telugu", "Hindi"],
        default: "English"
      },
      dateFormat: {
        type: String,
        enum: ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"],
        default: "DD/MM/YYYY"
      },
      timezone: {
        type: String,
        default: "Asia/Kolkata"
      }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Settings", settingsSchema);
