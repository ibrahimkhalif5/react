const Project = require("../models/Project");
const Experience = require("../models/Experience");
const Education = require("../models/Education");
const Skill = require("../models/Skills");
const Service = require("../models/Service");
const Contact = require("../models/Contact");

exports.getDashboard = async (_req, res) => {
  try {
    const [projects, experience, education, skills, services, messages, recentMessages] = await Promise.all([
      Project.countDocuments(),
      Experience.countDocuments(),
      Education.countDocuments(),
      Skill.countDocuments(),
      Service.countDocuments(),
      Contact.countDocuments(),
      Contact.find().sort({ createdAt: -1 }).limit(5).select("name email subject isRead createdAt").lean(),
    ]);
    res.status(200).json({ counts: { projects, experience, education, skills, services, messages }, recentMessages });
  } catch {
    res.status(500).json({ message: "Unable to load dashboard data." });
  }
};
