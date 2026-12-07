const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const ctrl = require("../controllers/orderController");
const { protect, adminOnly } = require("../middleware/auth");
const validate = require("../middleware/validate");

const addressValidators = [
  body("shippingAddress.fullName").trim().notEmpty().withMessage("Full name is required"),
  body("shippingAddress.email").isEmail().withMessage("A valid email is required"),
  body("shippingAddress.phone").trim().notEmpty().withMessage("Phone number is required"),
  body("shippingAddress.line1").trim().notEmpty().withMessage("Delivery address is required"),
  body("shippingAddress.city").trim().notEmpty().withMessage("City is required"),
  body("shippingAddress.state").trim().notEmpty().withMessage("State is required"),
  body("shippingAddress.pincode")
    .trim()
    .matches(/^[0-9]{5,6}$/)
    .withMessage("Enter a valid PIN code"),
  body("paymentMethod").isIn(["cod", "razorpay"]).withMessage("Choose a payment method"),
];

router.post("/", protect, addressValidators, validate, ctrl.createOrder);
router.get("/my", protect, ctrl.getMyOrders);

router.get("/", protect, adminOnly, ctrl.getOrders);
router.put("/:id/status", protect, adminOnly, ctrl.updateOrderStatus);
router.put("/:id/cancel", protect, ctrl.cancelOrder);
router.get("/:id", protect, ctrl.getOrder);

module.exports = router;
