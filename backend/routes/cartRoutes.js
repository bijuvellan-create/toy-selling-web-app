const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const ctrl = require("../controllers/cartController");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");

router.use(protect);

router.get("/", ctrl.getCart);
router.post(
  "/",
  [body("productId").notEmpty().withMessage("Product is required")],
  validate,
  ctrl.addToCart
);
router.post("/coupon", [body("code").trim().notEmpty().withMessage("Enter a coupon code")], validate, ctrl.applyCoupon);
router.delete("/coupon", ctrl.removeCoupon);
router.put("/:productId", ctrl.updateCartItem);
router.delete("/:productId", ctrl.removeCartItem);
router.delete("/", ctrl.clearCart);

module.exports = router;
