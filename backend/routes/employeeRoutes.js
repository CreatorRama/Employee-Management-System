const express = require("express");
const router = express.Router();
const {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  assignManager,
  getReportees,
  importCSV,
} = require("../controllers/employeeController");
const { protect, authorize } = require("../middleware/auth");
const upload = require("../middleware/upload");
const {
  employeeCreateValidation,
  employeeUpdateValidation,
} = require("../utils/validators");

router.use(protect);

router.get("/", authorize("SuperAdmin", "HR"), getEmployees);
router.post("/import", authorize("SuperAdmin", "HR"), upload.single("csvFile"), importCSV);
router.get("/:id/reportees", getReportees);
router.patch("/:id/manager", authorize("SuperAdmin", "HR"), assignManager);

router.get("/:id", getEmployeeById);
router.post("/", authorize("SuperAdmin", "HR"), employeeCreateValidation, createEmployee);
router.put("/:id", employeeUpdateValidation, updateEmployee);
router.delete("/:id", authorize("SuperAdmin"), deleteEmployee);

module.exports = router;
