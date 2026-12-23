const Department = require("../models/Department");
const Employee = require("../models/Employee");

// CREATE DEPARTMENT
exports.createDepartment = async (req, res) => {
  try {
    const {
      departmentId,
      name,
      description,
      manager,
      status
    } = req.body;

    if (!departmentId || !name) {
      return res.status(400).json({
        success: false,
        message: "Department ID and name are required."
      });
    }

    const existingDepartment = await Department.findOne({
      departmentId: departmentId.trim().toUpperCase()
    });

    if (existingDepartment) {
      return res.status(409).json({
        success: false,
        message: "Department ID already exists."
      });
    }

    if (manager) {
      const managerExists = await Employee.findById(manager);

      if (!managerExists) {
        return res.status(404).json({
          success: false,
          message: "Manager employee not found."
        });
      }
    }

    const department = await Department.create({
      departmentId,
      name,
      description,
      manager: manager || null,
      status: status || "Active"
    });

    res.status(201).json({
      success: true,
      message: "Department created successfully.",
      department
    });

  } catch (error) {
    console.error("Create department error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to create department."
    });
  }
};

// GET ALL DEPARTMENTS
exports.getDepartments = async (req, res) => {
  try {
    const departments = await Department.find()
      .populate("manager", "name email employeeId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: departments.length,
      departments
    });

  } catch (error) {
    console.error("Get departments error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch departments."
    });
  }
};

// GET DEPARTMENT BY MONGODB ID
exports.getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id)
      .populate("manager", "name email employeeId");

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found."
      });
    }

    res.status(200).json({
      success: true,
      department
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid department ID."
    });
  }
};

// UPDATE DEPARTMENT
exports.updateDepartment = async (req, res) => {
  try {
    const allowedFields = [
      "departmentId",
      "name",
      "description",
      "manager",
      "status"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.departmentId) {
      updates.departmentId = updates.departmentId.trim().toUpperCase();
    }

    if (updates.manager) {
      const managerExists = await Employee.findById(updates.manager);

      if (!managerExists) {
        return res.status(404).json({
          success: false,
          message: "Manager employee not found."
        });
      }
    }

    const department = await Department.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    ).populate("manager", "name email employeeId");

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Department updated successfully.",
      department
    });

  } catch (error) {
    console.error("Update department error:", error.message);

    res.status(400).json({
      success: false,
      message: "Unable to update department."
    });
  }
};

// DELETE DEPARTMENT
exports.deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found."
      });
    }

    const assignedEmployees = await Employee.countDocuments({
      department: department.name
    });

    if (assignedEmployees > 0) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete a department with assigned employees."
      });
    }

    await department.deleteOne();

    res.status(200).json({
      success: true,
      message: "Department deleted successfully."
    });

  } catch (error) {
    console.error("Delete department error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to delete department."
    });
  }
};