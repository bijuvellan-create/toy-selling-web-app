const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const ctrl = require("../controllers/categoryController");
const { protect, adminOnly, optionalAuth } = require("../middleware/auth");
const validate = require("../middleware/validate");

router.get("/", optionalAuth, ctrl.getCategories);
router.get("/:identifier", ctrl.getCategory);

router.post(
  "/",
  protect,
  adminOnly,
  [body("name").trim().isLength({ min: 2 }).withMessage("Category name is required")],
  validate,
  ctrl.createCategory
);
router.put("/:id", protect, adminOnly, ctrl.updateCategory);
router.delete("/:id", protect, adminOnly, ctrl.deleteCategory);

module.exports = router;
