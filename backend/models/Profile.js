const mongoose = require("mongoose");
const validUrl = (value) => !value || /^https?:\/\//i.test(value);

const profileSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    displayName: { type: String, trim: true },
    headline: { type: String, trim: true },
    tagline: { type: String, trim: true },
    introduction: { type: String, trim: true },
    biography: [{ type: String, trim: true }],
    location: { type: String, trim: true },
    phone: { type: String, trim: true },
    profileImage: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true, match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"] },
    github: { type: String, trim: true, validate: { validator: validUrl, message: "GitHub URL must start with http:// or https://" } },
    linkedin: { type: String, trim: true, validate: { validator: validUrl, message: "LinkedIn URL must start with http:// or https://" } },
    website: { type: String, trim: true, validate: { validator: validUrl, message: "Website URL must start with http:// or https://" } },
    resume: { type: String, trim: true },
    openTo: [{ type: String, trim: true }],
    currently: [{ label: String, title: String, place: String }],
    interests: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Profile", profileSchema);
