const Employee = require("../models/Employee");
const generateToken = require("../utils/generateToken");

// @route POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const employee = await Employee.findOne({ email, isDeleted: false }).select("+password");
    if (!employee) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (employee.status === "Inactive") {
      return res.status(403).json({ message: "Account is inactive. Contact an administrator." });
    }

    const isMatch = await employee.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(employee);
    const safeEmployee = employee.toObject();
    delete safeEmployee.password;

    res.json({ token, employee: safeEmployee });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/auth/logout
// JWTs are stateless, so logout is handled client-side by discarding the token.
// This endpoint exists for a consistent API contract and future blacklist support.
const logout = (req, res) => {
  res.json({ message: "Logged out successfully" });
};

// @route GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ _id: req.user._id, isDeleted: false }).populate(
      "reportingManager",
      "name employeeId designation"
    );
    res.json(employee);
  } catch (err) {
    next(err);
  }
};

module.exports = { login, logout, getMe };
