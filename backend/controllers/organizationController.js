const Employee = require("../models/Employee");

// @route GET /api/organization/tree
// Builds a nested reporting tree starting from top-level employees (no manager)
const getOrgTree = async (req, res, next) => {
  try {
    const all = await Employee.find({ isDeleted: false }).select(
      "name employeeId designation department status profileImage reportingManager"
    );

    const byId = {};
    all.forEach((emp) => {
      byId[emp._id] = { ...emp.toObject(), children: [] };
    });

    const roots = [];
    all.forEach((emp) => {
      const node = byId[emp._id];
      if (emp.reportingManager && byId[emp.reportingManager]) {
        byId[emp.reportingManager].children.push(node);
      } else {
        roots.push(node);
      }
    });

    res.json(roots);
  } catch (err) {
    next(err);
  }
};

module.exports = { getOrgTree };
