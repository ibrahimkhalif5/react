const Profile = require("../models/Profile");

exports.getProfile = async (_req, res) => {
  try {
    const profile = await Profile.findOne().sort({ createdAt: 1 }).lean();
    if (!profile) return res.status(404).json({ message: "Portfolio profile not found" });
    res.status(200).json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const editableFields = [
  "fullName", "displayName", "headline", "tagline", "introduction", "biography", "location",
  "phone", "profileImage", "email", "github", "linkedin", "website", "resume", "openTo",
  "currently", "interests",
];

exports.updateProfile = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ message: "A profile object is required." });
    }
    const updates = {};
    for (const field of editableFields) {
      if (Object.hasOwn(req.body, field)) updates[field] = req.body[field];
    }
    if (!updates.fullName && !await Profile.exists()) {
      return res.status(400).json({ message: "Full name is required to create the profile." });
    }
    const profile = await Profile.findOneAndUpdate(
      {},
      { $set: updates },
      { returnDocument: "after", upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.status(200).json(profile);
  } catch (error) {
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: status === 400 ? error.message : "Unable to save the profile." });
  }
};
