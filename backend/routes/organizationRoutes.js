const express = require("express");
const router = express.Router();
const { getOrgTree } = require("../controllers/organizationController");
const { protect } = require("../middleware/auth");

router.get("/tree", protect, getOrgTree);

module.exports = router;
