const { body, validationResult } = require("express-validator");

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const loginValidation = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
  handleValidation,
];

const employeeCreateValidation = [
  body("employeeId").trim().notEmpty().withMessage("Employee ID is required"),
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  body("phone").matches(/^[0-9]{10}$/).withMessage("Phone must be a 10 digit number"),
  body("department").trim().notEmpty().withMessage("Department is required"),
  body("designation").trim().notEmpty().withMessage("Designation is required"),
  body("salary").isFloat({ min: 0 }).withMessage("Salary must be a positive number"),
  body("joiningDate").isISO8601().withMessage("Joining date must be a valid date"),
  body("role").optional().isIn(["SuperAdmin", "HR", "Employee"]).withMessage("Invalid role"),
  body("status").optional().isIn(["Active", "Inactive"]).withMessage("Invalid status"),
  handleValidation,
];

const employeeUpdateValidation = [
  body("name").optional().trim().notEmpty().withMessage("Name cannot be empty"),
  body("email").optional().isEmail().withMessage("Valid email is required"),
  body("phone").optional().matches(/^[0-9]{10}$/).withMessage("Phone must be a 10 digit number"),
  body("salary").optional().isFloat({ min: 0 }).withMessage("Salary must be a positive number"),
  body("joiningDate").optional().isISO8601().withMessage("Joining date must be a valid date"),
  body("role").optional().isIn(["SuperAdmin", "HR", "Employee"]).withMessage("Invalid role"),
  body("status").optional().isIn(["Active", "Inactive"]).withMessage("Invalid status"),
  handleValidation,
];

module.exports = {
  loginValidation,
  employeeCreateValidation,
  employeeUpdateValidation,
};
