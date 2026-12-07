const rateLimit = require("express-rate-limit");

const isDev = process.env.NODE_ENV !== "production";

/** Gentle protection for authentication endpoints. */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDev ? 200 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts. Please try again in a few minutes." },
});

/** Protects public forms (contact / special requests) from spam. */
const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDev ? 100 : 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "You're sending requests too quickly. Please try again shortly." },
});

module.exports = { authLimiter, formLimiter };
