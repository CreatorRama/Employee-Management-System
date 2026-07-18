const Employee = require("../models/Employee");

// @route GET /api/dashboard/stats
const getStats = async (req, res, next) => {
  try {
    const [total, active, inactive, departments] = await Promise.all([
      Employee.countDocuments({ isDeleted: false }),
      Employee.countDocuments({ isDeleted: false, status: "Active" }),
      Employee.countDocuments({ isDeleted: false, status: "Inactive" }),
      Employee.distinct("department", { isDeleted: false }),
    ]);

    const departmentBreakdown = await Employee.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: "$department", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      totalEmployees: total,
      activeEmployees: active,
      inactiveEmployees: inactive,
      departmentCount: departments.length,
      departmentBreakdown: departmentBreakdown.map((d) => ({
        department: d._id || "Unassigned",
        count: d.count,
      })),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats };
