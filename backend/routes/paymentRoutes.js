const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const ctrl = require("../controllers/paymentController");
const { protect, adminOnly } = require("../middleware/auth");
const validate = require("../middleware/validate");

router.get("/config", ctrl.getPaymentConfig);
router.post("/razorpay/order", protect, [body("orderId").notEmpty()], validate, ctrl.createRazorpayOrder);
router.post("/razorpay/verify", protect, ctrl.verifyRazorpayPayment);
router.post("/razorpay/failed", protect, ctrl.markPaymentFailed);
router.get("/", protect, adminOnly, ctrl.getPayments);

module.exports = router;
