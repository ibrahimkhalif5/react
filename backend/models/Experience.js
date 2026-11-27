const mongoose = require("mongoose");

const experienceSchema = new mongoose.Schema(
  {
    organization: { type: String, required: true, trim: true },
    jobTitle: { type: String, required: true, trim: true },
    employmentType: { type: String, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, default: null },
    current: { type: Boolean, default: false },
    responsibilities: [{ type: String, trim: true }],
    achievements: [{ type: String, trim: true }],
    technologies: [{ type: String, trim: true }],
    logo: { type: String, trim: true },
    location: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true }
);

experienceSchema.pre("validate", function () {
  if (this.current) this.endDate = null;
  if (this.endDate && this.startDate && this.endDate < this.startDate) {
    this.invalidate("endDate", "End date must be after the start date.");
  }
});

module.exports = mongoose.model("Experience", experienceSchema);
