require("dotenv").config({ path: require("path").resolve(__dirname, ".env") });

const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");

const parseMonth = (value) => {
  const match = value.match(/^([A-Za-z]{3})\s+(\d{4})$/);
  if (!match) throw new Error(`Unsupported month/year value: ${value}`);
  const month = new Date(`${match[1]} 1, ${match[2]}`).getMonth();
  return new Date(Date.UTC(Number(match[2]), month, 1));
};

const dateRange = (value) => {
  const [start, end] = value.split(" - ");
  return { startDate: parseMonth(start), endDate: end === "Present" ? null : parseMonth(end) };
};

const isBlank = (value) =>
  value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);

const fillMissingFields = (document, values) => {
  for (const [key, value] of Object.entries(values)) {
    if (isBlank(document[key]) && !isBlank(value)) document[key] = value;
  }
};

const normalizeInstitution = (value) => value.toLowerCase().replace(/\s+updated\s*$/, "").trim();
const programmeFromDegree = (degree) => {
  if (degree.includes(" - ")) return degree.split(" - ").slice(1).join(" - ");
  return degree.match(/\bin\s+(.+)$/i)?.[1] || degree;
};

async function seed() {
  const portfolio = await import("../frontend/src/data/portfolio.js");
  await mongoose.connect(process.env.MONGO_URI);

  const Profile = require("./models/Profile");
  const Project = require("./models/Project");
  const Education = require("./models/Education");
  const Experience = require("./models/Experience");
  const Skill = require("./models/Skills");
  const Service = require("./models/Service");
  const Exploring = require("./models/Exploring");

  const profileData = {
    fullName: portfolio.site.fullName,
    displayName: portfolio.site.name,
    headline: portfolio.site.role,
    tagline: portfolio.site.tagline,
    introduction: portfolio.heroIntro,
    biography: portfolio.aboutParagraphs,
    location: "Toronto",
    profileImage: portfolio.profileImage,
    email: portfolio.site.email,
    github: portfolio.site.github,
    linkedin: portfolio.site.linkedin,
    website: portfolio.site.website,
    resume: portfolio.site.resume,
    openTo: portfolio.openTo,
    currently: portfolio.currently,
    interests: portfolio.interests,
  };
  let profile = await Profile.findOne().sort({ createdAt: 1 });
  if (!profile) profile = new Profile(profileData);
  else {
    fillMissingFields(profile, profileData);
    if (profile.location === "Toronto, Ontario, Canada") profile.location = profileData.location;
  }
  await profile.save();

  for (const project of portfolio.projects) {
    const values = {
      title: project.name,
      description: project.description,
      techStack: project.technologies,
      image: project.image,
      category: project.category,
      role: project.role,
      outcome: project.outcome,
      liveDemoUrl: project.url || undefined,
      featured: true,
    };
    let existing = await Project.findOne({ title: project.name });
    if (!existing) existing = new Project(values);
    else {
      fillMissingFields(existing, values);
      existing.featured = true;
      const currentImage = existing.image;
      const localImage = currentImage && path.basename(currentImage);
      if (localImage && !/^https?:\/\//i.test(currentImage) &&
          !fs.existsSync(path.resolve(__dirname, "../frontend/src/assets", localImage))) {
        existing.image = project.image;
      }
    }
    await existing.save();
  }

  for (const item of portfolio.education) {
    const values = {
      institution: item.school,
      qualification: item.degree,
      fieldOfStudy: programmeFromDegree(item.degree),
      ...dateRange(item.period),
      description: item.description,
      location: item.location,
      status: item.badge,
    };
    let existing = await Education.findOne({ institution: item.school });
    if (!existing) {
      const normalized = normalizeInstitution(item.school);
      const candidates = await Education.find();
      existing = candidates.find((candidate) => normalizeInstitution(candidate.institution) === normalized);
    }
    if (!existing) existing = new Education(values);
    else fillMissingFields(existing, values);
    await existing.save();
  }

  for (const [index, role] of portfolio.experience.roles.entries()) {
    const values = {
      organization: role.organization,
      jobTitle: role.title,
      employmentType: "",
      ...dateRange(role.period),
      current: /present/i.test(role.period),
      responsibilities: role.bullets,
      achievements: [],
      location: role.location,
      technologies: index === 0 ? portfolio.experience.technologies : [],
    };
    let existing = await Experience.findOne({ organization: role.organization, jobTitle: role.title });
    if (!existing) existing = new Experience(values);
    else fillMissingFields(existing, values);
    await existing.save();
  }

  const seenSkills = new Set();
  for (const [order, group] of portfolio.skillGroups.entries()) {
    for (const skill of group.skills) {
      if (seenSkills.has(skill.name)) continue;
      seenSkills.add(skill.name);
      let existing = await Skill.findOne({ name: skill.name });
      if (!existing) existing = new Skill({ name: skill.name, category: group.title, proficiencyLevel: "Intermediate", icon: skill.name, url: skill.url, displayOrder: order });
      else fillMissingFields(existing, { category: group.title, icon: skill.name, url: skill.url, displayOrder: order });
      await existing.save();
    }
  }

  for (const [index, service] of portfolio.services.entries()) {
    let existing = await Service.findOne({ title: service.title });
    if (!existing) existing = new Service({ ...service, icon: service.title, displayOrder: index });
    else fillMissingFields(existing, { ...service, icon: service.title, displayOrder: index });
    await existing.save();
  }

  for (const [index, item] of portfolio.exploring.entries()) {
    let existing = await Exploring.findOne({ title: item.title });
    if (!existing) existing = new Exploring({ ...item, displayOrder: index });
    else fillMissingFields(existing, { ...item, displayOrder: index });
    await existing.save();
  }

  console.log("Portfolio content records are ready.");
}

seed()
  .catch((error) => {
    console.error(`Portfolio seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
