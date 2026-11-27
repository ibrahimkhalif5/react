const mongoose = require("mongoose");
const Experience = require("../models/Experience");

exports.getExperiences = async (_req, res) => {
  try {
    const records = await Experience.find({ isActive: { $ne: false } }).sort({ displayOrder: 1, startDate: -1 });
    res.status(200).json(records);
  } catch {
    res.status(500).json({ message: "Unable to load experience records." });
  }
};

exports.getAllExperiences = async (_req, res) => {
  try {
    const records = await Experience.find().sort({ displayOrder: 1, startDate: -1 });
    res.status(200).json(records);
  } catch {
    res.status(500).json({ message: "Unable to load experience records." });
  }
};

exports.getExperienceById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid record ID." });
    const record = await Experience.findById(req.params.id);
    if (!record || record.isActive === false) return res.status(404).json({ message: "Experience record not found." });
    res.status(200).json(record);
  } catch {
    res.status(500).json({ message: "Unable to load the experience record." });
  }
};

exports.createExperience = async (req, res) => {
  try {
    const record = await Experience.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: status === 400 ? error.message : "Unable to create the experience record." });
  }
};

exports.updateExperience = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid record ID." });
    const record = await Experience.findByIdAndUpdate(req.params.id, { $set: req.body }, {
      returnDocument: "after",
      runValidators: true,
      strict: "throw",
    });
    if (!record) return res.status(404).json({ message: "Experience record not found." });
    res.status(200).json(record);
  } catch (error) {
    const status = error.name === "ValidationError" || error.name === "CastError" || error.name === "StrictModeError" ? 400 : 500;
    res.status(status).json({ message: status === 400 ? error.message : "Unable to update the experience record." });
  }
};

exports.deleteExperience = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid record ID." });
    const record = await Experience.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ message: "Experience record not found." });
    res.status(200).json({ message: "Experience record deleted." });
  } catch {
    res.status(500).json({ message: "Unable to delete the experience record." });
  }
};
