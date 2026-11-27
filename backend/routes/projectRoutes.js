const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const {
  getProjects,
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");

router.get("/admin", protect, getAllProjects);

// Route for /api/projects
// GET  /api/projects -> getProjects
// POST /api/projects -> createProject
router.route("/")
  .get(getProjects)
  .post(protect, createProject)
  

// Route for /api/projects/:id
// GET    /api/projects/:id -> getProjectById
// PUT    /api/projects/:id -> updateProject
// DELETE /api/projects/:id -> deleteProject
router.route("/:id")
  .get(getProjectById)
  .put(protect, updateProject)
  .delete(protect, deleteProject);

module.exports = router;
