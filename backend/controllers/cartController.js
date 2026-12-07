const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const asyncHandler = require("../utils/asyncHandler");
const { buildTotals } = require("../utils/pricing");

const PRODUCT_FIELDS = "name slug images price discountPrice finalPrice stock isActive category";

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate("items.product", PRODUCT_FIELDS);
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await cart.populate("items.product", PRODUCT_FIELDS);
  }
  return cart;
};

const summarizeCart = async (cart) => {
  // Drop references to deleted / inactive products.
  const validItems = cart.items.filter((item) => item.product && item.product.isActive);
  if (validItems.length !== cart.items.length) {
    cart.items = cart.items.filter((item) => item.product && item.product.isActive);
    await cart.save();
  }

  const items = validItems.map((item) => ({
    product: item.product,
    quantity: item.quantity,
    lineTotal: item.product.finalPrice * item.quantity,
  }));

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  let coupon = null;

  if (cart.couponCode) {
    coupon = await Coupon.findOne({ code: cart.couponCode });
  }

  const totals = buildTotals({ subtotal, coupon });

  return {
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    summary: {
      ...totals,
      coupon: coupon
        ? {
            code: coupon.code,
            description: coupon.description,
            discountType: coupon.discountType,
            discountValue: coupon.discountValue,
          }
        : null,
    },
  };
};

// @desc    Get the signed-in customer's cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  res.json({ cart: await summarizeCart(cart) });
});

// @desc    Add a product to cart
// @route   POST /api/cart
// @access  Private
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    res.status(404);
    throw new Error("This toy is no longer available");
  }
  if (product.stock < 1) {
    res.status(400);
    throw new Error("This toy is out of stock");
  }

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find((i) => i.product && i.product._id.toString() === product._id.toString());

  if (existing) {
    const next = existing.quantity + Math.max(1, Number(quantity));
    if (next > product.stock) {
      res.status(400);
      throw new Error(`Only ${product.stock} left in stock`);
    }
    existing.quantity = next;
  } else {
    cart.items.push({ product: product._id, quantity: Math.min(product.stock, Math.max(1, Number(quantity))) });
  }

  await cart.save();
  const populated = await getOrCreateCart(req.user._id);
  res.status(201).json({ message: `${product.name} added to cart`, cart: await summarizeCart(populated) });
});

// @desc    Update an item quantity
// @route   PUT /api/cart/:productId
// @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.find((i) => i.product && i.product._id.toString() === req.params.productId);

  if (!item) {
    res.status(404);
    throw new Error("This item is not in your cart");
  }

  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty < 1) {
    res.status(400);
    throw new Error("Quantity must be at least 1");
  }
  if (qty > item.product.stock) {
    res.status(400);
    throw new Error(`Only ${item.product.stock} left in stock`);
  }

  item.quantity = qty;
  await cart.save();
  const populated = await getOrCreateCart(req.user._id);
  res.json({ message: "Cart updated", cart: await summarizeCart(populated) });
});

// @desc    Remove an item from cart
// @route   DELETE /api/cart/:productId
// @access  Private
const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter((i) => i.product && i.product._id.toString() !== req.params.productId);
  await cart.save();
  const populated = await getOrCreateCart(req.user._id);
  res.json({ message: "Item removed", cart: await summarizeCart(populated) });
});

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  cart.couponCode = null;
  await cart.save();
  res.json({ message: "Cart cleared", cart: await summarizeCart(cart) });
});

// @desc    Apply a coupon code
// @route   POST /api/cart/coupon
// @access  Private
const applyCoupon = asyncHandler(async (req, res) => {
  const code = String(req.body.code || "").trim().toUpperCase();
  const cart = await getOrCreateCart(req.user._id);
  const subtotal = cart.items.reduce(
    (sum, i) => sum + (i.product?.finalPrice || 0) * i.quantity,
    0
  );

  const coupon = await Coupon.findOne({ code });
  if (!coupon) {
    res.status(404);
    throw new Error("That coupon code doesn't exist");
  }

  const { calculateCouponDiscount } = require("../utils/pricing");
  const result = calculateCouponDiscount(coupon, subtotal);
  if (result.reason) {
    res.status(400);
    throw new Error(result.reason);
  }

  cart.couponCode = code;
  await cart.save();
  res.json({
    message: `Coupon applied - you saved ₹${result.discount}`,
    cart: await summarizeCart(cart),
  });
});

// @desc    Remove applied coupon
// @route   DELETE /api/cart/coupon
// @access  Private
const removeCoupon = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.couponCode = null;
  await cart.save();
  res.json({ message: "Coupon removed", cart: await summarizeCart(cart) });
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  applyCoupon,
  removeCoupon,
  getOrCreateCart,
};
