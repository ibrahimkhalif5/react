const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  const configuredAdmin = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  if (!configuredAdmin) {
    return res.status(503).json({ message: "Admin access is not configured. Set ADMIN_EMAIL in backend/.env." });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Access denied. Please sign in." });
  }

  try {
    const token = authHeader.slice("Bearer ".length);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("_id email");
    if (!user || user.email.toLowerCase() !== configuredAdmin) {
      return res.status(403).json({ message: "Administrator access is required." });
    }
    req.user = { id: user._id, email: user.email };
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired session. Please sign in again." });
  }
};

module.exports = protect;
