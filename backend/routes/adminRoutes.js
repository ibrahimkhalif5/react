const express = require("express");
const protect = require("../middleware/authMiddleware");
const { getDashboard } = require("../controllers/adminController");

const router = express.Router();
router.get("/dashboard", protect, getDashboard);

module.exports = router;
