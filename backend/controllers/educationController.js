const mongoose = require("mongoose");
const Education = require("../models/Education");

const sortOrder = { displayOrder: 1, startDate: -1 };

exports.getAllEducation = async (_req, res) => {
  try {
    res.status(200).json(await Education.find().sort(sortOrder));
  } catch {
    res.status(500).json({ message: "Unable to load education records." });
  }
};

exports.getPublicEducation = async (_req, res) => {
  try {
    res.status(200).json(await Education.find({ isActive: { $ne: false } }).sort(sortOrder));
  } catch {
    res.status(500).json({ message: "Unable to load education records." });
  }
};

exports.getEducationById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid record ID." });
    const record = await Education.findById(req.params.id);
    if (!record || record.isActive === false) return res.status(404).json({ message: "Education record not found." });
    res.status(200).json(record);
  } catch {
    res.status(500).json({ message: "Unable to load the education record." });
  }
};

exports.createEducation = async (req, res) => {
  try {
    const record = await Education.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: status === 400 ? error.message : "Unable to create the education record." });
  }
};

exports.updateEducation = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid record ID." });
    const record = await Education.findByIdAndUpdate(req.params.id, { $set: req.body }, {
      returnDocument: "after",
      runValidators: true,
      strict: "throw",
    });
    if (!record) return res.status(404).json({ message: "Education record not found." });
    res.status(200).json(record);
  } catch (error) {
    const status = error.name === "ValidationError" || error.name === "CastError" || error.name === "StrictModeError" ? 400 : 500;
    res.status(status).json({ message: status === 400 ? error.message : "Unable to update the education record." });
  }
};

exports.deleteEducation = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid record ID." });
    const record = await Education.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ message: "Education record not found." });
    res.status(200).json({ message: "Education record deleted." });
  } catch {
    res.status(500).json({ message: "Unable to delete the education record." });
  }
};
