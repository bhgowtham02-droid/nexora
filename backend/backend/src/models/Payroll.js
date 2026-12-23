
const mongoose = require("mongoose");

const payrollSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true
    },

    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12
    },

    year: {
      type: Number,
      required: true,
      min: 2000
    },

    basicSalary: {
      type: Number,
      required: true,
      min: 0
    },

    allowances: {
      type: Number,
      default: 0,
      min: 0
    },

    deductions: {
      type: Number,
      default: 0,
      min: 0
    },

    grossSalary: {
      type: Number,
      required: true,
      min: 0
    },

    netSalary: {
      type: Number,
      required: true,
      min: 0
    },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed"],
      default: "Pending"
    },

    paymentDate: {
      type: Date,
      default: null
    },

    paymentMethod: {
      type: String,
      enum: ["Bank Transfer", "UPI", "Cash", "Other"],
      default: "Bank Transfer"
    },

    transactionReference: {
      type: String,
      trim: true,
      default: ""
    },

    remarks: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },

    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Automatically calculate salary totals
payrollSchema.pre("validate", function () {
  if (
    Number.isFinite(this.basicSalary) &&
    Number.isFinite(this.allowances) &&
    Number.isFinite(this.deductions)
  ) {
    this.grossSalary = this.basicSalary + this.allowances;

    this.netSalary = this.grossSalary - this.deductions;

    if (this.netSalary < 0) {
      this.invalidate(
        "deductions",
        "Deductions cannot exceed gross salary."
      );
    }
  }
});

// Prevent duplicate payroll for the same employee and month
payrollSchema.index(
  {
    employee: 1,
    month: 1,
    year: 1
  },
  {
    unique: true
  }
);

payrollSchema.index({
  year: -1,
  month: -1
});

module.exports = mongoose.model("Payroll", payrollSchema);
