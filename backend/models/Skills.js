const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: [true, "Skill name is required"] 
    },
    category: { type: String, required: true, trim: true },
    proficiencyLevel: { 
      type: String, 
      enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
      default: "Intermediate"
    },
    icon: { type: String },
    url: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Skill", skillSchema);
