require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Employee = require("../models/Employee");

const seed = async () => {
  await connectDB();

  const existing = await Employee.findOne({ email: "admin@ems.com" });
  if (existing) {
    console.log("Super Admin already exists (admin@ems.com). Skipping seed.");
    return mongoose.connection.close();
  }

  await Employee.create({
    employeeId: "EMP0001",
    name: "System Administrator",
    email: "admin@ems.com",
    password: "Admin@123",
    phone: "9999999999",
    department: "Administration",
    designation: "Super Admin",
    salary: 100000,
    joiningDate: new Date(),
    status: "Active",
    role: "SuperAdmin",
  });

  console.log("Super Admin created:");
  console.log("  email: admin@ems.com");
  console.log("  password: Admin@123");
  mongoose.connection.close();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
