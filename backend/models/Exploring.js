const mongoose = require("mongoose");

const exploringSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    points: [{ type: String, trim: true }],
    image: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Exploring", exploringSchema);
