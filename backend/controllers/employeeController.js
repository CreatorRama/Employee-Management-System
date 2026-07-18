const fs = require("fs");
const csv = require("csv-parser");
const Employee = require("../models/Employee");

// Fields an "Employee" role is allowed to change on their own profile
const SELF_EDITABLE_FIELDS = ["phone", "profileImage", "password"];

// @route GET /api/employees
// Supports: search (name/email), filter (department, role, status), sort, pagination
const getEmployees = async (req, res, next) => {
  try {
    const {
      search = "",
      department,
      role,
      status,
      sortBy = "createdAt",
      order = "desc",
      page = 1,
      limit = 10,
    } = req.query;

    const query = { isDeleted: false };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    if (department) query.department = department;
    if (role) query.role = role;
    if (status) query.status = status;

    const allowedSortFields = ["joiningDate", "name", "createdAt", "salary"];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
    const sortOrder = order === "asc" ? 1 : -1;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const [employees, total] = await Promise.all([
      Employee.find(query)
        .populate("reportingManager", "name employeeId designation")
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limitNum),
      Employee.countDocuments(query),
    ]);

    res.json({
      employees,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/employees/:id
const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ _id: req.params.id, isDeleted: false }).populate(
      "reportingManager",
      "name employeeId designation"
    );
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    // Employees may only view their own profile; HR/SuperAdmin can view anyone
    if (req.user.role === "Employee" && String(employee._id) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden: you can only view your own profile" });
    }

    res.json(employee);
  } catch (err) {
    next(err);
  }
};

// @route POST /api/employees  (SuperAdmin, HR)
const createEmployee = async (req, res, next) => {
  try {
    const payload = { ...req.body };

    // Only SuperAdmin may create another SuperAdmin
    if (payload.role === "SuperAdmin" && req.user.role !== "SuperAdmin") {
      return res.status(403).json({ message: "Only Super Admin can assign the Super Admin role" });
    }

    if (payload.reportingManager) {
      const manager = await Employee.findOne({ _id: payload.reportingManager, isDeleted: false });
      if (!manager) return res.status(400).json({ message: "Reporting manager not found" });
    }

    const employee = await Employee.create(payload);
    const safe = employee.toObject();
    delete safe.password;
    res.status(201).json(safe);
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/employees/:id
const updateEmployee = async (req, res, next) => {
  try {
    const target = await Employee.findOne({ _id: req.params.id, isDeleted: false });
    if (!target) return res.status(404).json({ message: "Employee not found" });

    let updates = { ...req.body };
    delete updates.employeeId; // immutable identifier
    delete updates.isDeleted;

    if (req.user.role === "Employee") {
      if (String(target._id) !== String(req.user._id)) {
        return res.status(403).json({ message: "Forbidden: you can only edit your own profile" });
      }
      // Restrict self-service edits to a safe subset of fields
      updates = Object.fromEntries(
        Object.entries(updates).filter(([key]) => SELF_EDITABLE_FIELDS.includes(key))
      );
    }

    if (req.user.role === "HR") {
      if (updates.role === "SuperAdmin") {
        return res.status(403).json({ message: "HR cannot assign the Super Admin role" });
      }
      if (target.role === "SuperAdmin" && updates.role && updates.role !== "SuperAdmin") {
        return res.status(403).json({ message: "HR cannot change a Super Admin's role" });
      }
    }

    if (updates.reportingManager) {
      if (String(updates.reportingManager) === String(target._id)) {
        return res.status(400).json({ message: "An employee cannot report to themselves" });
      }
      const wouldCycle = await createsCircularReporting(target._id, updates.reportingManager);
      if (wouldCycle) {
        return res.status(400).json({ message: "This assignment would create a circular reporting chain" });
      }
    }

    Object.assign(target, updates);
    await target.save();

    const safe = target.toObject();
    delete safe.password;
    res.json(safe);
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/employees/:id  (SuperAdmin only) - soft delete
const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ _id: req.params.id, isDeleted: false });
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    // Reassign direct reports to the deleted employee's own manager to keep the tree valid
    await Employee.updateMany(
      { reportingManager: employee._id },
      { reportingManager: employee.reportingManager || null }
    );

    employee.isDeleted = true;
    employee.status = "Inactive";
    await employee.save();

    res.json({ message: "Employee soft-deleted successfully" });
  } catch (err) {
    next(err);
  }
};

// @route PATCH /api/employees/:id/manager  (SuperAdmin, HR)
const assignManager = async (req, res, next) => {
  try {
    const { managerId } = req.body;
    const employee = await Employee.findOne({ _id: req.params.id, isDeleted: false });
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    if (managerId) {
      if (String(managerId) === String(employee._id)) {
        return res.status(400).json({ message: "An employee cannot report to themselves" });
      }
      const manager = await Employee.findOne({ _id: managerId, isDeleted: false });
      if (!manager) return res.status(400).json({ message: "Reporting manager not found" });

      const wouldCycle = await createsCircularReporting(employee._id, managerId);
      if (wouldCycle) {
        return res.status(400).json({ message: "This assignment would create a circular reporting chain" });
      }
    }

    employee.reportingManager = managerId || null;
    await employee.save();

    res.json({ message: "Reporting manager updated", employee });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/employees/:id/reportees
const getReportees = async (req, res, next) => {
  try {
    const reportees = await Employee.find({ reportingManager: req.params.id, isDeleted: false }).select(
      "name employeeId designation department status profileImage"
    );
    res.json(reportees);
  } catch (err) {
    next(err);
  }
};

// @route POST /api/employees/import  (SuperAdmin, HR) - CSV bulk import
const importCSV = async (req, res, next) => {
  if (!req.file) return res.status(400).json({ message: "No CSV file uploaded" });

  const results = [];
  const errors = [];

  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on("data", (row) => results.push(row))
    .on("end", async () => {
      let created = 0;
      for (const [index, row] of results.entries()) {
        try {
          if (!row.employeeId || !row.name || !row.email || !row.password) {
            errors.push({ row: index + 2, message: "Missing required field(s)" });
            continue;
          }
          await Employee.create({
            employeeId: row.employeeId,
            name: row.name,
            email: row.email,
            password: row.password,
            phone: row.phone,
            department: row.department,
            designation: row.designation,
            salary: Number(row.salary) || 0,
            joiningDate: row.joiningDate ? new Date(row.joiningDate) : new Date(),
            status: row.status || "Active",
            role: row.role || "Employee",
          });
          created += 1;
        } catch (err) {
          errors.push({ row: index + 2, message: err.message });
        }
      }
      fs.unlink(req.file.path, () => {});
      res.json({ message: `Import complete`, created, failed: errors.length, errors });
    })
    .on("error", (err) => next(err));
};

// Walks up the reporting chain from candidateManagerId to make sure
// assigning it as employeeId's manager would not create a cycle.
async function createsCircularReporting(employeeId, candidateManagerId) {
  let currentId = candidateManagerId;
  const visited = new Set();
  while (currentId) {
    if (String(currentId) === String(employeeId)) return true;
    if (visited.has(String(currentId))) break; // already-broken cycle elsewhere, avoid infinite loop
    visited.add(String(currentId));
    const current = await Employee.findById(currentId).select("reportingManager");
    currentId = current ? current.reportingManager : null;
  }
  return false;
}

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  assignManager,
  getReportees,
  importCSV,
};
