
const User = require("../models/user");
const Employee = require("../models/Employee");

// ADMIN: Get all pending registration requests
exports.getPendingApprovals = async (req, res) => {
  try {
    const pendingUsers = await User.find({
      role: "employee",
      approvalStatus: "pending"
    })
      .select("-password")
      .populate(
        "employee",
        "name email employeeId department designation status"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: pendingUsers.length,
      users: pendingUsers
    });

  } catch (error) {
    console.error("Get pending approvals error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch pending registrations."
    });
  }
};

// ADMIN: Approve employee registration
exports.approveRegistration = async (req, res) => {
  try {
    const user = await User.findOne({
      _id: req.params.userId,
      role: "employee",
      approvalStatus: "pending"
    }).populate("employee");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Pending registration not found."
      });
    }

    if (!user.employee || user.employee.status !== "Active") {
      return res.status(400).json({
        success: false,
        message: "The linked employee record is missing or inactive."
      });
    }

    if (user.mustChangePassword || user.registrationStatus !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Employee has not completed account activation."
      });
    }

    user.approvalStatus = "approved";
    user.registrationStatus = "registered";
    user.isActive = true;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Employee registration approved successfully."
    });

  } catch (error) {
    console.error("Approve registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to approve registration."
    });
  }
};

// ADMIN: Reject employee registration
exports.rejectRegistration = async (req, res) => {
  try {
    const user = await User.findOne({
      _id: req.params.userId,
      role: "employee",
      approvalStatus: "pending"
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Pending registration not found."
      });
    }

    user.approvalStatus = "rejected";
    user.isActive = false;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Employee registration rejected successfully."
    });

  } catch (error) {
    console.error("Reject registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reject registration."
    });
  }
};
