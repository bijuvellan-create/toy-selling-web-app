const crypto = require("crypto");
const User = require("../models/User");
const Cart = require("../models/Cart");
const asyncHandler = require("../utils/asyncHandler");
const generateToken = require("../utils/generateToken");

const authPayload = (user) => ({
  token: generateToken(user._id),
  user: user.toSafeJSON(),
});

// @desc    Register a new customer
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, address } = req.body;

  const existing = await User.findOne({ email: String(email).toLowerCase() });
  if (existing) {
    res.status(409);
    throw new Error("An account with this email already exists. Try signing in.");
  }

  const addresses = address && address.line1
    ? [
        {
          label: address.label || "Home",
          line1: address.line1,
          line2: address.line2 || "",
          city: address.city,
          state: address.state,
          pincode: address.pincode,
          phone,
          isDefault: true,
        },
      ]
    : [];

  const user = await User.create({
    name,
    email,
    phone,
    password,
    addresses,
    role: "customer",
  });

  res.status(201).json({
    message: "Welcome to PlayNest! Your account is ready.",
    ...authPayload(user),
  });
});

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").toLowerCase().trim();
  const { password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Incorrect email or password");
  }
  if (!user.isActive) {
    res.status(403);
    throw new Error("This account has been deactivated. Please contact support.");
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  res.json({ message: `Welcome back, ${user.name.split(" ")[0]}!`, ...authPayload(user) });
});

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  const cartCount = await Cart.findOne({ user: req.user._id });
  const count = cartCount?.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;
  res.json({ user: req.user.toSafeJSON(), cartCount: count });
});

// @desc    Update profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.name = req.body.name?.trim() || user.name;
  user.phone = req.body.phone?.trim() || user.phone;
  await user.save({ validateBeforeSave: false });
  res.json({ message: "Profile updated", user: user.toSafeJSON() });
});

// @desc    Change password
// @route   PUT /api/auth/password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select("+password");

  if (!(await user.matchPassword(currentPassword))) {
    res.status(401);
    throw new Error("Your current password is incorrect");
  }

  user.password = newPassword;
  await user.save();
  res.json({ message: "Password changed successfully" });
});

// @desc    Request a password reset token
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase().trim() });

  // Always respond positively so the endpoint can't be used to discover accounts.
  const genericMessage = "If an account exists for that email, a password reset link has been created.";

  if (!user) return res.json({ message: genericMessage });

  const resetToken = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
  user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  // In production connect an email provider here and email a link containing resetToken.
  // For this demo, the token is returned in development so the flow can be completed.
  const devToken = process.env.NODE_ENV !== "production" ? resetToken : undefined;

  res.json({
    message: genericMessage,
    ...(devToken ? { resetToken: devToken, expiresInMinutes: 30 } : {}),
  });
});

// @desc    Reset password with token
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash("sha256").update(req.body.token).digest("hex");
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select("+password");

  if (!user) {
    res.status(400);
    throw new Error("This reset link is invalid or has expired");
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({ message: "Your password has been reset. You can sign in now." });
});

// @desc    Add a delivery address
// @route   POST /api/auth/addresses
// @access  Private
const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { label, line1, line2, city, state, pincode, phone, isDefault } = req.body;

  if (isDefault) user.addresses.forEach((a) => (a.isDefault = false));
  user.addresses.push({
    label: label || "Home",
    line1,
    line2: line2 || "",
    city,
    state,
    pincode,
    phone: phone || user.phone,
    isDefault: Boolean(isDefault) || user.addresses.length === 0,
  });
  await user.save();
  res.status(201).json({ message: "Address saved", addresses: user.addresses });
});

// @desc    Update an address
// @route   PUT /api/auth/addresses/:addressId
// @access  Private
const updateAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) {
    res.status(404);
    throw new Error("Address not found");
  }

  const fields = ["label", "line1", "line2", "city", "state", "pincode", "phone"];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) address[f] = req.body[f];
  });

  if (req.body.isDefault) {
    user.addresses.forEach((a) => (a.isDefault = false));
    address.isDefault = true;
  }

  await user.save();
  res.json({ message: "Address updated", addresses: user.addresses });
});

// @desc    Delete an address
// @route   DELETE /api/auth/addresses/:addressId
// @access  Private
const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) {
    res.status(404);
    throw new Error("Address not found");
  }
  address.deleteOne();
  if (user.addresses.length > 0 && !user.addresses.some((a) => a.isDefault)) {
    user.addresses[0].isDefault = true;
  }
  await user.save();
  res.json({ message: "Address removed", addresses: user.addresses });
});

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  addAddress,
  updateAddress,
  deleteAddress,
};
