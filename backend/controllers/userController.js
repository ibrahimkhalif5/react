const User = require("../models/User");
const jwt = require("jsonwebtoken");

const getTokenLifetime = () => {
  const configured = (process.env.JWT_EXPIRES_IN || "").trim();
  if (/^\d+$/.test(configured)) return Number(configured);
  if (/^\d+(ms|s|m|h|d|w|y)$/i.test(configured)) return configured;
  return "12h";
};

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get one user by ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Create a new user
exports.createUser = async (req, res) => {
  res.status(403).json({ message: "Public account registration is disabled." });
};

// Update a user by ID  
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
      runValidators: true,
    });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
// Delete a user by ID
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Delete all users
exports.deleteAllUsers = async (req, res) => {
  try {
    await User.deleteMany();
    res.status(200).json({ message: "All users deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// User logout
exports.logoutUser = async (req, res) => {
  res.status(200).json({
    message: "Logout successful. Please remove your token from the client."
    
  });
};






// User login
exports.loginUser = async (req, res) => {
  const { email, password } = req.body || {};
  try {
    if (!process.env.ADMIN_EMAIL) {
      return res.status(503).json({ message: "Admin access is not configured. Set ADMIN_EMAIL in backend/.env." });
    }
    if (!process.env.JWT_SECRET) {
      return res.status(503).json({ message: "Authentication is not configured on the server." });
    }
    if (typeof email !== "string" || typeof password !== "string" || email.trim().toLowerCase() !== process.env.ADMIN_EMAIL.trim().toLowerCase()) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const escapedEmail = email.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const user = await User.findOne({ email: new RegExp(`^${escapedEmail}$`, "i") }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: getTokenLifetime(),
    });
    res.status(200).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


