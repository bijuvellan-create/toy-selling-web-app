const Coupon = require("../models/Coupon");
const asyncHandler = require("../utils/asyncHandler");
const { calculateCouponDiscount, round } = require("../utils/pricing");

// @desc    Validate a coupon against a subtotal (used for guest carts / checkout preview)
// @route   POST /api/coupons/validate
// @access  Public
const validateCoupon = asyncHandler(async (req, res) => {
  const code = String(req.body.code || "").trim().toUpperCase();
  const subtotal = round(req.body.subtotal);

  const coupon = await Coupon.findOne({ code });
  if (!coupon) {
    res.status(404);
    throw new Error("That coupon code doesn't exist");
  }

  const { discount, reason } = calculateCouponDiscount(coupon, subtotal);
  if (reason) {
    res.status(400);
    throw new Error(reason);
  }

  res.json({
    valid: true,
    coupon: {
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
    },
    discount,
    message: `You saved ₹${discount}!`,
  });
});

// @desc    List coupons
// @route   GET /api/coupons
// @access  Private/Admin
const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ coupons });
});

// @desc    Create coupon
// @route   POST /api/coupons
// @access  Private/Admin
const createCoupon = asyncHandler(async (req, res) => {
  const body = req.body;
  const code = String(body.code || "").trim().toUpperCase();
  if (await Coupon.exists({ code })) {
    res.status(409);
    throw new Error("This coupon code already exists");
  }

  const coupon = await Coupon.create({
    code,
    description: body.description || "",
    discountType: body.discountType,
    discountValue: Number(body.discountValue),
    minOrderValue: Number(body.minOrderValue) || 0,
    maxDiscount: Number(body.maxDiscount) || 0,
    expiresAt: body.expiresAt,
    usageLimit: Number(body.usageLimit) || 0,
    isActive: body.isActive !== false,
  });

  res.status(201).json({ message: "Coupon created", coupon });
});

// @desc    Update coupon
// @route   PUT /api/coupons/:id
// @access  Private/Admin
const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    res.status(404);
    throw new Error("Coupon not found");
  }

  const fields = ["description", "discountType"];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) coupon[f] = req.body[f];
  });
  ["discountValue", "minOrderValue", "maxDiscount", "usageLimit"].forEach((f) => {
    if (req.body[f] !== undefined) coupon[f] = Number(req.body[f]) || 0;
  });
  if (req.body.code) coupon.code = String(req.body.code).toUpperCase();
  if (req.body.expiresAt) coupon.expiresAt = req.body.expiresAt;
  if (req.body.isActive !== undefined) coupon.isActive = Boolean(req.body.isActive);

  await coupon.save();
  res.json({ message: "Coupon updated", coupon });
});

// @desc    Delete coupon
// @route   DELETE /api/coupons/:id
// @access  Private/Admin
const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    res.status(404);
    throw new Error("Coupon not found");
  }
  await coupon.deleteOne();
  res.json({ message: "Coupon deleted" });
});

module.exports = { validateCoupon, getCoupons, createCoupon, updateCoupon, deleteCoupon };
