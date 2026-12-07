const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const ctrl = require("../controllers/requirementController");
const { protect, adminOnly, optionalAuth } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { formLimiter } = require("../middleware/rateLimiters");

router.post(
  "/",
  formLimiter,
  optionalAuth,
  [
    body("name").trim().isLength({ min: 2 }).withMessage("Please enter your name"),
    body("email").isEmail().withMessage("Please enter a valid email"),
    body("phone").trim().notEmpty().withMessage("Please enter your phone number"),
    body("requestedProduct").trim().notEmpty().withMessage("Tell us which toy you're looking for"),
    body("requirements").trim().isLength({ min: 10 }).withMessage("Please describe your requirements (10+ characters)"),
    body("budget").optional().isNumeric().withMessage("Budget must be a number"),
  ],
  validate,
  ctrl.createRequirement
);

router.get("/my", protect, ctrl.getMyRequirements);
router.get("/", protect, adminOnly, ctrl.getRequirements);
router.get("/:id", protect, adminOnly, ctrl.getRequirement);
router.put("/:id", protect, adminOnly, ctrl.updateRequirement);
router.delete("/:id", protect, adminOnly, ctrl.deleteRequirement);

module.exports = router;
