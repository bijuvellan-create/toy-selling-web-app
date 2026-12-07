const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const ctrl = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { authLimiter } = require("../middleware/rateLimiters");

router.post(
  "/register",
  authLimiter,
  [
    body("name").trim().isLength({ min: 2, max: 80 }).withMessage("Please enter your full name"),
    body("email").isEmail().withMessage("Please enter a valid email address").normalizeEmail(),
    body("phone")
      .trim()
      .matches(/^[0-9+\-\s()]{7,15}$/)
      .withMessage("Please enter a valid mobile number"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    body("confirmPassword")
      .custom((value, { req }) => value === undefined || value === req.body.password)
      .withMessage("Passwords do not match"),
    body("address.line1").optional({ values: "falsy" }).trim(),
  ],
  validate,
  ctrl.register
);

router.post(
  "/login",
  authLimiter,
  [
    body("email").isEmail().withMessage("Please enter a valid email address").normalizeEmail(),
    body("password").notEmpty().withMessage("Please enter your password"),
  ],
  validate,
  ctrl.login
);

router.post(
  "/forgot-password",
  authLimiter,
  [body("email").isEmail().withMessage("Please enter a valid email address").normalizeEmail()],
  validate,
  ctrl.forgotPassword
);

router.post(
  "/reset-password",
  authLimiter,
  [
    body("token").notEmpty().withMessage("Reset token is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],
  validate,
  ctrl.resetPassword
);

router.get("/me", protect, ctrl.getMe);
router.put("/profile", protect, [body("name").optional().trim().isLength({ min: 2 })], validate, ctrl.updateProfile);
router.put(
  "/password",
  protect,
  [
    body("currentPassword").notEmpty().withMessage("Enter your current password"),
    body("newPassword").isLength({ min: 6 }).withMessage("New password must be at least 6 characters"),
  ],
  validate,
  ctrl.changePassword
);

router.post(
  "/addresses",
  protect,
  [
    body("line1").trim().notEmpty().withMessage("Address line 1 is required"),
    body("city").trim().notEmpty().withMessage("City is required"),
    body("state").trim().notEmpty().withMessage("State is required"),
    body("pincode").trim().matches(/^[0-9]{5,6}$/).withMessage("Enter a valid PIN code"),
  ],
  validate,
  ctrl.addAddress
);
router.put("/addresses/:addressId", protect, ctrl.updateAddress);
router.delete("/addresses/:addressId", protect, ctrl.deleteAddress);

module.exports = router;
