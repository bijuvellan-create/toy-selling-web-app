const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const ctrl = require("../controllers/newsletterController");
const { protect, adminOnly } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { formLimiter } = require("../middleware/rateLimiters");

router.post(
  "/",
  formLimiter,
  [body("email").isEmail().withMessage("Please enter a valid email")],
  validate,
  ctrl.subscribe
);
router.get("/", protect, adminOnly, ctrl.getSubscribers);
router.delete("/:id", protect, adminOnly, ctrl.deleteSubscriber);

module.exports = router;
