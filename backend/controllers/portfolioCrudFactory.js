const mongoose = require("mongoose");

module.exports = function createPortfolioCrud(Model) {
  return {
    listPublic: async (_req, res) => {
      try {
        const records = await Model.find({ isActive: { $ne: false } }).sort({ displayOrder: 1, createdAt: -1 });
        res.status(200).json(records);
      } catch {
        res.status(500).json({ message: "Unable to load portfolio content." });
      }
    },
    listAdmin: async (_req, res) => {
      try {
        const records = await Model.find().sort({ displayOrder: 1, createdAt: -1 });
        res.status(200).json(records);
      } catch {
        res.status(500).json({ message: "Unable to load content records." });
      }
    },
    getById: async (req, res) => {
      try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid record ID." });
        const record = await Model.findById(req.params.id);
        if (!record || record.isActive === false) return res.status(404).json({ message: "Record not found." });
        res.status(200).json(record);
      } catch {
        res.status(500).json({ message: "Unable to load the record." });
      }
    },
    create: async (req, res) => {
      try {
        const record = await Model.create(req.body);
        res.status(201).json(record);
      } catch (error) {
        const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
        res.status(status).json({ message: status === 400 ? error.message : "Unable to create the record." });
      }
    },
    update: async (req, res) => {
      try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid record ID." });
        const record = await Model.findByIdAndUpdate(req.params.id, { $set: req.body }, {
          returnDocument: "after",
          runValidators: true,
          strict: "throw",
        });
        if (!record) return res.status(404).json({ message: "Record not found." });
        res.status(200).json(record);
      } catch (error) {
        const status = error.name === "ValidationError" || error.name === "CastError" || error.name === "StrictModeError" ? 400 : 500;
        res.status(status).json({ message: status === 400 ? error.message : "Unable to update the record." });
      }
    },
    remove: async (req, res) => {
      try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid record ID." });
        const record = await Model.findByIdAndDelete(req.params.id);
        if (!record) return res.status(404).json({ message: "Record not found." });
        res.status(200).json({ message: "Record deleted." });
      } catch {
        res.status(500).json({ message: "Unable to delete the record." });
      }
    },
  };
};
