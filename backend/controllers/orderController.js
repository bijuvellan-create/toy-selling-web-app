const crypto = require("crypto");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const Payment = require("../models/Payment");
const Cart = require("../models/Cart");
const asyncHandler = require("../utils/asyncHandler");
const { generateOrderNumber } = require("../utils/helpers");
const { buildTotals } = require("../utils/pricing");
const { getRazorpay, isRazorpayEnabled } = require("../utils/razorpay");

const getUniqueOrderNumber = async () => {
  for (let i = 0; i < 5; i++) {
    const candidate = generateOrderNumber();
    if (!(await Order.exists({ orderNumber: candidate }))) return candidate;
  }
  return `PN-${Date.now()}`;
};

/** Validates cart lines against live product data and returns trusted line items. */
const buildOrderItems = async (rawItems) => {
  const merged = new Map();
  for (const raw of rawItems) {
    const productId = raw.product?._id || raw.product || raw.productId;
    const qty = Math.max(1, Math.floor(Number(raw.quantity) || 1));
    if (!productId) continue;
    merged.set(String(productId), (merged.get(String(productId)) || 0) + qty);
  }

  const items = [];
  for (const [productId, quantity] of merged) {
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      const err = new Error("One of the toys in your cart is no longer available");
      err.statusCode = 400;
      throw err;
    }
    if (product.stock < quantity) {
      const err = new Error(`Only ${product.stock} unit(s) of ${product.name} are available`);
      err.statusCode = 400;
      throw err;
    }
    items.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0] || "",
      price: product.finalPrice,
      quantity,
    });
  }

  if (items.length === 0) {
    const err = new Error("Your cart is empty");
    err.statusCode = 400;
    throw err;
  }
  return items;
};

const reserveStock = async (items) => {
  const reserved = [];
  for (const item of items) {
    const result = await Product.updateOne(
      { _id: item.product, stock: { $gte: item.quantity }, isActive: true },
      { $inc: { stock: -item.quantity } }
    );
    if (result.modifiedCount === 0) {
      // Roll back anything already reserved before failing.
      await Promise.all(
        reserved.map((r) => Product.updateOne({ _id: r.product }, { $inc: { stock: r.quantity } }))
      );
      const err = new Error(`${item.name} just went out of stock. Please update your cart.`);
      err.statusCode = 409;
      throw err;
    }
    reserved.push(item);
  }
};

// @desc    Place an order
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod, notes } = req.body;
  const method = paymentMethod === "cod" ? "cod" : "razorpay";

  if (method === "razorpay" && !isRazorpayEnabled()) {
    res.status(503);
    throw new Error(
      "Online payments are not configured yet. Please choose Cash on Delivery or add Razorpay test keys on the server."
    );
  }

  const cart = await Cart.findOne({ user: req.user._id });
  const rawItems = Array.isArray(req.body.items) && req.body.items.length ? req.body.items : cart?.items || [];
  const items = await buildOrderItems(rawItems);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const requestedCoupon = (req.body.couponCode || cart?.couponCode || "").toUpperCase() || null;
  let coupon = null;

  if (requestedCoupon) {
    coupon = await Coupon.findOne({ code: requestedCoupon });
    if (!coupon) {
      res.status(400);
      throw new Error("The coupon code applied is no longer valid");
    }
  }

  const totals = buildTotals({ subtotal, coupon });
  if (totals.couponError) {
    res.status(400);
    throw new Error(totals.couponError);
  }

  await reserveStock(items);

  const orderNumber = await getUniqueOrderNumber();
  const order = await Order.create({
    orderNumber,
    user: req.user._id,
    items,
    shippingAddress,
    subtotal: totals.subtotal,
    discount: totals.discount,
    shippingFee: totals.shippingFee,
    total: totals.total,
    couponCode: coupon?.code || null,
    paymentMethod: method,
    paymentStatus: "pending",
    orderStatus: method === "cod" ? "Confirmed" : "Pending",
    notes: notes || "",
    placedAt: new Date(),
    statusHistory: [
      {
        status: method === "cod" ? "Confirmed" : "Pending",
        note:
          method === "cod"
            ? "Order placed with Cash on Delivery"
            : "Order created - awaiting online payment",
        by: "customer",
      },
    ],
  });

  await Payment.create({
    order: order._id,
    user: req.user._id,
    provider: method === "cod" ? "cod" : "razorpay",
    amount: totals.total,
    status: method === "cod" ? "pending" : "created",
  });

  let razorpayInfo = null;

  if (method === "razorpay") {
    try {
      const razorpay = getRazorpay();
      const rzpOrder = await razorpay.orders.create({
        amount: totals.total * 100,
        currency: "INR",
        receipt: orderNumber,
        notes: { orderId: String(order._id), orderNumber },
      });
      order.razorpayOrderId = rzpOrder.id;
      await order.save();
      await Payment.updateOne({ order: order._id }, { razorpayOrderId: rzpOrder.id });
      razorpayInfo = {
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      };
    } catch (err) {
      // Roll back stock and order so the customer can retry cleanly.
      await Promise.all(items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } })));
      await Payment.deleteMany({ order: order._id });
      await order.deleteOne();
      res.status(502);
      throw new Error("We couldn't start the payment. Please try again or use Cash on Delivery.");
    }
  }

  if (coupon) {
    coupon.usedCount += 1;
    await coupon.save();
  }

  if (cart) {
    cart.items = [];
    cart.couponCode = null;
    await cart.save();
  }

  res.status(201).json({
    message: method === "cod" ? "Order placed successfully!" : "Order created. Complete payment to confirm.",
    order,
    razorpay: razorpayInfo,
  });
});

// @desc    Get signed-in customer's orders
// @route   GET /api/orders/my
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ orders });
});

// @desc    Get a single order
// @route   GET /api/orders/:id
// @access  Private (owner or admin)
const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (order.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    res.status(403);
    throw new Error("You don't have access to this order");
  }
  res.json({ order });
});

// @desc    Cancel an order
// @route   PUT /api/orders/:id/cancel
// @access  Private (owner)
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("You don't have access to this order");
  }
  if (["Shipped", "Delivered", "Cancelled"].includes(order.orderStatus)) {
    res.status(400);
    throw new Error(`An order that is ${order.orderStatus.toLowerCase()} can no longer be cancelled`);
  }

  if (!order.restocked) {
    await Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } })));
    order.restocked = true;
  }

  order.orderStatus = "Cancelled";
  order.cancelReason = req.body.reason || "Cancelled by customer";
  if (order.paymentStatus === "paid") order.paymentStatus = "refunded";
  order.statusHistory.push({
    status: "Cancelled",
    note: order.cancelReason,
    by: "customer",
  });
  await order.save();

  res.json({ message: "Order cancelled", order });
});

// @desc    Admin: list all orders
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const filter = {};

  if (req.query.status && req.query.status !== "all") filter.orderStatus = req.query.status;
  if (req.query.paymentStatus && req.query.paymentStatus !== "all")
    filter.paymentStatus = req.query.paymentStatus;

  if (req.query.search) {
    const rx = new RegExp(req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ orderNumber: rx }, { "shippingAddress.fullName": rx }, { "shippingAddress.email": rx }];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Order.countDocuments(filter),
  ]);

  res.json({ orders, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

// @desc    Admin: update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const allowed = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"];
  if (!allowed.includes(status)) {
    res.status(400);
    throw new Error("Invalid order status");
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  if (order.orderStatus === status) {
    return res.json({ message: "Order status unchanged", order });
  }
  if (order.orderStatus === "Cancelled") {
    res.status(400);
    throw new Error("A cancelled order cannot be updated");
  }

  if (status === "Cancelled" && !order.restocked) {
    await Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } })));
    order.restocked = true;
    if (order.paymentStatus === "paid") order.paymentStatus = "refunded";
  }

  if (status === "Delivered" && order.paymentMethod === "cod") {
    order.paymentStatus = "paid";
    await Payment.findOneAndUpdate({ order: order._id }, { status: "captured", method: "cod" });
  }

  order.orderStatus = status;
  order.statusHistory.push({ status, note: note || `Status updated to ${status}`, by: "admin" });
  await order.save();

  res.json({ message: `Order marked as ${status}`, order });
});

module.exports = { createOrder, getMyOrders, getOrder, cancelOrder, getOrders, updateOrderStatus };
