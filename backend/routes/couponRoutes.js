const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const ctrl = require("../controllers/couponController");
const { protect, adminOnly } = require("../middleware/auth");
const validate = require("../middleware/validate");

router.post(
  "/validate",
  [body("code").trim().notEmpty().withMessage("Enter a coupon code")],
  validate,
  ctrl.validateCoupon
);

router.get("/", protect, adminOnly, ctrl.getCoupons);
router.post(
  "/",
  protect,
  adminOnly,
  [
    body("code").trim().isLength({ min: 3 }).withMessage("Coupon code must be at least 3 characters"),
    body("discountType").isIn(["percentage", "fixed"]).withMessage("Invalid discount type"),
    body("discountValue").isFloat({ min: 1 }).withMessage("Enter a discount value"),
    body("expiresAt").isISO8601().withMessage("Choose an expiry date"),
  ],
  validate,
  ctrl.createCoupon
);
router.put("/:id", protect, adminOnly, ctrl.updateCoupon);
router.delete("/:id", protect, adminOnly, ctrl.deleteCoupon);

module.exports = router;
