const Project = require("../models/Project");
const mongoose = require("mongoose");

// @desc    Get all projects
// @route   GET /api/projects
// Equivalent to Project::all() in Laravel
exports.getProjects = async (req, res) => {
  try {
    const filter = { isActive: { $ne: false } };
    if (req.query.featured === "true") filter.featured = true;
    const projects = await Project.find(filter).sort({ displayOrder: 1, createdAt: -1 });
    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// Equivalent to Project::findOrFail($id) in Laravel
exports.getProjectById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid project ID." });
    const project = await Project.findOne({ _id: req.params.id, isActive: { $ne: false } });
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new project
// @route   POST /api/projects
// Equivalent to Project::create($request->all()) in Laravel
exports.createProject = async (req, res) => {
  try {
    const newProject = await Project.create(req.body);
    res.status(201).json(newProject);
  } catch (error) {
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: status === 400 ? error.message : "Unable to create the project." });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// Equivalent to $project->update($request->all()) in Laravel
exports.updateProject = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid project ID." });
    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { returnDocument: "after", runValidators: true, strict: "throw" }
    );
    if (!updatedProject) return res.status(404).json({ message: "Project not found" });
    res.status(200).json(updatedProject);
  } catch (error) {
    const status = error.name === "ValidationError" || error.name === "CastError" || error.name === "StrictModeError" ? 400 : 500;
    res.status(status).json({ message: status === 400 ? error.message : "Unable to update the project." });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// Equivalent to $project->delete() in Laravel
exports.deleteProject = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid project ID." });
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.status(200).json({ message: "Project removed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllProjects = async (_req, res) => {
  try {
    const projects = await Project.find().sort({ displayOrder: 1, createdAt: -1 });
    res.status(200).json(projects);
  } catch {
    res.status(500).json({ message: "Unable to load project records." });
  }
};
