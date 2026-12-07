const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const ctrl = require("../controllers/contactController");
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
    body("subject").trim().notEmpty().withMessage("Please add a subject"),
    body("message").trim().isLength({ min: 10 }).withMessage("Please write a message of at least 10 characters"),
  ],
  validate,
  ctrl.createMessage
);

router.get("/", protect, adminOnly, ctrl.getMessages);
router.put("/:id", protect, adminOnly, ctrl.updateMessage);
router.delete("/:id", protect, adminOnly, ctrl.deleteMessage);

module.exports = router;
