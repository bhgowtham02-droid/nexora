
const mongoose = require("mongoose");
const Payroll = require("../models/Payroll");
const Employee = require("../models/Employee");

// ADMIN: Create payroll
exports.createPayroll = async (req, res) => {
  try {
    const {
      employeeId,
      month,
      year,
      basicSalary,
      allowances = 0,
      deductions = 0,
      paymentMethod,
      remarks
    } = req.body;

    if (!employeeId || !month || !year || basicSalary === undefined) {
      return res.status(400).json({
        success: false,
        message: "Employee ID, month, year and basic salary are required."
      });
    }

    const employee = await Employee.findById(employeeId);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found."
      });
    }

    if (employee.status !== "Active") {
      return res.status(400).json({
        success: false,
        message: "Payroll cannot be created for an inactive employee."
      });
    }

    const numericMonth = Number(month);
    const numericYear = Number(year);
    const numericBasic = Number(basicSalary);
    const numericAllowances = Number(allowances);
    const numericDeductions = Number(deductions);

    const values = [
      numericMonth,
      numericYear,
      numericBasic,
      numericAllowances,
      numericDeductions
    ];

    if (
      !values.every(Number.isFinite) ||
      !Number.isInteger(numericMonth) ||
      numericMonth < 1 ||
      numericMonth > 12 ||
      !Number.isInteger(numericYear) ||
      numericYear < 2000 ||
      numericBasic < 0 ||
      numericAllowances < 0 ||
      numericDeductions < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid payroll amounts, month and year."
      });
    }

    const grossSalary = numericBasic + numericAllowances;

    if (numericDeductions > grossSalary) {
      return res.status(400).json({
        success: false,
        message: "Deductions cannot exceed gross salary."
      });
    }

    const existingPayroll = await Payroll.findOne({
      employee: employee._id,
      month: numericMonth,
      year: numericYear
    });

    if (existingPayroll) {
      return res.status(409).json({
        success: false,
        message: "Payroll already exists for this employee and month."
      });
    }

    const payroll = await Payroll.create({
      employee: employee._id,
      month: numericMonth,
      year: numericYear,
      basicSalary: numericBasic,
      allowances: numericAllowances,
      deductions: numericDeductions,
      grossSalary,
      netSalary: grossSalary - numericDeductions,
      paymentMethod,
      remarks,
      generatedBy: req.user._id
    });

    const result = await Payroll.findById(payroll._id)
      .populate("employee", "employeeId name email department designation");

    return res.status(201).json({
      success: true,
      message: "Payroll created successfully.",
      payroll: result
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Payroll already exists for this employee and month."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create payroll.",
      error: error.message
    });
  }
};

// ADMIN: Get all payroll records
exports.getAllPayroll = async (req, res) => {
  try {
    const payroll = await Payroll.find()
      .populate("employee", "employeeId name email department designation")
      .populate("generatedBy", "name email")
      .sort({ year: -1, month: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: payroll.length,
      payroll
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch payroll records.",
      error: error.message
    });
  }
};

// EMPLOYEE: Get own payroll records
exports.getMyPayroll = async (req, res) => {
  try {
    if (!req.user.employee) {
      return res.status(400).json({
        success: false,
        message: "Your account is not linked to an employee profile."
      });
    }

    const payroll = await Payroll.find({
      employee: req.user.employee
    }).sort({ year: -1, month: -1 });

    return res.status(200).json({
      success: true,
      count: payroll.length,
      payroll
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch your payroll records.",
      error: error.message
    });
  }
};

// ADMIN: Get payroll for one employee
exports.getEmployeePayroll = async (req, res) => {
  try {
    const { employeeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID."
      });
    }

    const employee = await Employee.findById(employeeId);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found."
      });
    }

    const payroll = await Payroll.find({
      employee: employee._id
    }).sort({ year: -1, month: -1 });

    return res.status(200).json({
      success: true,
      count: payroll.length,
      payroll
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch employee payroll.",
      error: error.message
    });
  }
};

// ADMIN: Update payment status
exports.updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      paymentStatus,
      paymentDate,
      paymentMethod,
      transactionReference,
      remarks
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payroll ID."
      });
    }

    if (!["Pending", "Paid", "Failed"].includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status."
      });
    }

    const payroll = await Payroll.findById(id);

    if (!payroll) {
      return res.status(404).json({
        success: false,
        message: "Payroll record not found."
      });
    }

    if (paymentStatus === "Paid") {
      if (!paymentDate || Number.isNaN(new Date(paymentDate).getTime())) {
        return res.status(400).json({
          success: false,
          message: "A valid payment date is required for paid payroll."
        });
      }

      payroll.paymentDate = new Date(paymentDate);
    } else {
      payroll.paymentDate = null;
    }

    if (paymentMethod !== undefined) {
      const validMethods = ["Bank Transfer", "UPI", "Cash", "Other"];

      if (!validMethods.includes(paymentMethod)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment method."
        });
      }

      payroll.paymentMethod = paymentMethod;
    }

    if (transactionReference !== undefined) {
      if (typeof transactionReference !== "string") {
        return res.status(400).json({
          success: false,
          message: "Transaction reference must be text."
        });
      }

      payroll.transactionReference = transactionReference.trim();
    }

    if (remarks !== undefined) {
      if (typeof remarks !== "string" || remarks.length > 500) {
        return res.status(400).json({
          success: false,
          message: "Remarks must be text of up to 500 characters."
        });
      }

      payroll.remarks = remarks.trim();
    }

    payroll.paymentStatus = paymentStatus;

    await payroll.save();

    const updatedPayroll = await Payroll.findById(id)
      .populate("employee", "employeeId name email department designation")
      .populate("generatedBy", "name email");

    return res.status(200).json({
      success: true,
      message: "Payroll payment status updated successfully.",
      payroll: updatedPayroll
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update payment status.",
      error: error.message
    });
  }
};
