const mongoose = require("mongoose");
const validUrl = (value) => !value || /^https?:\/\//i.test(value);

const projectSchema = new mongoose.Schema(
  {
    title: { 
      type: String, 
      required: [true, "Project title is required"] 
    },
    description: { 
      type: String, 
      required: [true, "Project description is required"] 
    },
    techStack: [{ type: String }], // Array of technologies, e.g. ["React", "Express", "MongoDB"]
    image: { type: String }, // Image URL or path
    images: [{ type: String }], // Optional additional screenshots
    category: { type: String },
    role: { type: String },
    outcome: { type: String },
    githubUrl: { type: String, trim: true, validate: { validator: validUrl, message: "GitHub URL must start with http:// or https://" } },
    liveDemoUrl: { type: String, trim: true, validate: { validator: validUrl, message: "Live URL must start with http:// or https://" } },
    featured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);
