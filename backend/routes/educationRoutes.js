const Express = require("express");
const router = Express.Router();
const protect = require("../middleware/authMiddleware");
const educationController = require("../controllers/educationController");

// GET all education entries
router.get("/admin", protect, educationController.getAllEducation);
router.get("/", educationController.getPublicEducation);

// GET one education entry by ID
router.get("/:id", educationController.getEducationById);

// POST a new education entry
router.post("/", protect, educationController.createEducation);

// PUT an existing education entry by ID
router.put("/:id", protect, educationController.updateEducation);

// DELETE an education entry by ID
router.delete("/:id", protect, educationController.deleteEducation);

module.exports = router;
