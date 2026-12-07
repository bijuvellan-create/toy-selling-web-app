const crypto = require("crypto");
const Order = require("../models/Order");
const Payment = require("../models/Payment");
const asyncHandler = require("../utils/asyncHandler");
const { getRazorpay, isRazorpayEnabled } = require("../utils/razorpay");

// @desc    Public payment configuration for the checkout UI
// @route   GET /api/payments/config
// @access  Public
const getPaymentConfig = asyncHandler(async (req, res) => {
  res.json({
    razorpayEnabled: isRazorpayEnabled(),
    keyId: isRazorpayEnabled() ? process.env.RAZORPAY_KEY_ID : null,
    currency: "INR",
  });
});

// @desc    Create (or reuse) a Razorpay order for an existing PlayNest order
// @route   POST /api/payments/razorpay/order
// @access  Private
const createRazorpayOrder = asyncHandler(async (req, res) => {
  if (!isRazorpayEnabled()) {
    res.status(503);
    throw new Error("Razorpay is not configured on this server");
  }

  const order = await Order.findById(req.body.orderId);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("You don't have access to this order");
  }
  if (order.paymentStatus === "paid") {
    res.status(400);
    throw new Error("This order is already paid");
  }
  if (order.paymentMethod !== "razorpay") {
    res.status(400);
    throw new Error("This order is not set up for online payment");
  }

  const razorpay = getRazorpay();
  let rzpOrder;

  if (order.razorpayOrderId) {
    try {
      rzpOrder = await razorpay.orders.fetch(order.razorpayOrderId);
      if (rzpOrder.status === "paid") {
        res.status(400);
        throw new Error("Payment has already been completed for this order");
      }
    } catch (err) {
      rzpOrder = null;
    }
  }

  if (!rzpOrder) {
    rzpOrder = await razorpay.orders.create({
      amount: order.total * 100,
      currency: "INR",
      receipt: order.orderNumber,
      notes: { orderId: String(order._id), orderNumber: order.orderNumber },
    });
  }

  order.razorpayOrderId = rzpOrder.id;
  await order.save();
  await Payment.findOneAndUpdate(
    { order: order._id },
    { razorpayOrderId: rzpOrder.id, status: "created" },
    { upsert: true, new: true }
  );

  res.json({
    razorpayOrderId: rzpOrder.id,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
    orderNumber: order.orderNumber,
  });
});

// @desc    Verify a Razorpay payment signature and mark the order paid
// @route   POST /api/payments/razorpay/verify
// @access  Private
const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    res.status(400);
    throw new Error("Missing payment verification details");
  }
  if (!isRazorpayEnabled()) {
    res.status(503);
    throw new Error("Razorpay is not configured on this server");
  }

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("You don't have access to this order");
  }
  if (order.razorpayOrderId !== razorpay_order_id) {
    res.status(400);
    throw new Error("Payment does not match this order");
  }

  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const signatureValid =
    expected.length === razorpay_signature.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature));

  const payment = await Payment.findOne({ order: order._id });

  if (!signatureValid) {
    if (payment) {
      payment.status = "failed";
      payment.failureReason = "Signature verification failed";
      payment.razorpayPaymentId = razorpay_payment_id;
      await payment.save();
    }
    order.paymentStatus = "failed";
    await order.save();
    res.status(400);
    throw new Error("Payment verification failed. If money was deducted, contact support with your order number.");
  }

  if (order.paymentStatus !== "paid") {
    order.paymentStatus = "paid";
    order.razorpayPaymentId = razorpay_payment_id;
    order.orderStatus = "Confirmed";
    order.statusHistory.push({
      status: "Confirmed",
      note: "Payment verified successfully",
      by: "system",
    });
    await order.save();
  }

  if (payment) {
    payment.status = "captured";
    payment.signatureVerified = true;
    payment.razorpayPaymentId = razorpay_payment_id;
    payment.razorpaySignature = razorpay_signature;
    payment.razorpayOrderId = razorpay_order_id;
    await payment.save();
  }

  res.json({ message: "Payment successful! Your order is confirmed.", order });
});

// @desc    Mark a failed/cancelled Razorpay checkout
// @route   POST /api/payments/razorpay/failed
// @access  Private
const markPaymentFailed = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.body.orderId);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("You don't have access to this order");
  }
  if (order.paymentStatus === "paid") {
    return res.json({ message: "Payment already completed", order });
  }

  order.paymentStatus = "failed";
  await order.save();
  await Payment.findOneAndUpdate(
    { order: order._id },
    { status: "failed", failureReason: req.body.reason || "Checkout closed before payment" }
  );

  res.json({ message: "Payment was not completed. You can retry from your orders page.", order });
});

// @desc    Admin: list payments
// @route   GET /api/payments
// @access  Private/Admin
const getPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find()
    .populate("order", "orderNumber total orderStatus")
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({ payments });
});

module.exports = {
  getPaymentConfig,
  createRazorpayOrder,
  verifyRazorpayPayment,
  markPaymentFailed,
  getPayments,
};
