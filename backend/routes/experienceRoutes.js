const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const controller = require("../controllers/experienceController");

router.get("/admin", protect, controller.getAllExperiences);
router.get("/", controller.getExperiences);
router.get("/:id", controller.getExperienceById);
router.post("/", protect, controller.createExperience);
router.put("/:id", protect, controller.updateExperience);
router.delete("/:id", protect, controller.deleteExperience);

module.exports = router;
