const jwt = require("jsonwebtoken");
const Employee = require("../models/Employee");

// Verifies the JWT and attaches the authenticated employee to req.user
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized, no token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const employee = await Employee.findOne({ _id: decoded.id, isDeleted: false });
    if (!employee) {
      return res.status(401).json({ message: "Not authorized, employee not found" });
    }
    if (employee.status === "Inactive") {
      return res.status(403).json({ message: "Account is inactive. Contact an administrator." });
    }

    req.user = employee;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Not authorized, invalid or expired token" });
  }
};

// Restricts access to specific roles, e.g. authorize("SuperAdmin", "HR")
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden: insufficient permissions" });
    }
    next();
  };
};

module.exports = { protect, authorize };
