
const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true
    },

    date: {
      type: Date,
      required: true
    },

    checkIn: {
      type: Date,
      default: null
    },

    checkOut: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: ["Present", "Absent", "Late", "Half Day", "On Leave"],
      default: "Present"
    },

    checkInMethod: {
      type: String,
      enum: ["face", "fingerprint", "nfc", "windows_hello", "admin_manual"],
      default: null
    },

    checkOutMethod: {
      type: String,
      enum: ["face", "fingerprint", "nfc", "windows_hello", "admin_manual"],
      default: null
    },

    verificationStatus: {
      type: String,
      enum: ["verified", "pending", "failed", "manual"],
      default: "pending"
    },

    checkInDeviceId: {
      type: String,
      default: null,
      trim: true
    },

    checkOutDeviceId: {
      type: String,
      default: null,
      trim: true
    },

    remarks: {
      type: String,
      default: "",
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// One daily attendance record per employee
attendanceSchema.index(
  { employee: 1, date: 1 },
  { unique: true }
);

module.exports =
  mongoose.models.Attendance ||
  mongoose.model("Attendance", attendanceSchema);
