const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

/** Verifies the Bearer JWT and attaches the current user to req.user. */
const protect = asyncHandler(async (req, res, next) => {
  let token;
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) token = header.split(" ")[1];

  if (!token) {
    res.status(401);
    throw new Error("Please sign in to continue");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET || "playnest-dev-only-secret-change-me");
  } catch (err) {
    res.status(401);
    throw new Error("Your session has expired. Please sign in again.");
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    res.status(401);
    throw new Error("Account no longer exists");
  }
  if (!user.isActive) {
    res.status(403);
    throw new Error("This account has been deactivated. Please contact support.");
  }

  req.user = user;
  next();
});

/** Restricts a route to administrators. Use after protect. */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") return next();
  res.status(403);
  next(new Error("Admin access only"));
};

/** Optional auth: attaches user when a valid token is present, never blocks. */
const optionalAuth = async (req, res, next) => {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) return next();
  try {
    const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET || "playnest-dev-only-secret-change-me");
    req.user = await User.findById(decoded.id);
  } catch (err) {
    req.user = null;
  }
  next();
};

module.exports = { protect, adminOnly, optionalAuth };
