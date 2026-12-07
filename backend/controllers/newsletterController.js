const Newsletter = require("../models/Newsletter");
const asyncHandler = require("../utils/asyncHandler");

// @desc    Subscribe to the newsletter
// @route   POST /api/newsletter
// @access  Public
const subscribe = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").toLowerCase().trim();
  if (!email) {
    res.status(400);
    throw new Error("Please enter your email address");
  }

  const existing = await Newsletter.findOne({ email });
  if (existing) {
    if (!existing.isActive) {
      existing.isActive = true;
      await existing.save();
      return res.json({ message: "Welcome back! You're subscribed again." });
    }
    return res.json({ message: "You're already on the PlayNest list. Hang tight for the next drop!" });
  }

  await Newsletter.create({ email });
  res.status(201).json({ message: "You're in! Watch your inbox for playful updates." });
});

// @desc    Admin: list subscribers
// @route   GET /api/newsletter
// @access  Private/Admin
const getSubscribers = asyncHandler(async (req, res) => {
  const subscribers = await Newsletter.find().sort({ createdAt: -1 });
  res.json({ subscribers });
});

// @desc    Admin: remove subscriber
// @route   DELETE /api/newsletter/:id
// @access  Private/Admin
const deleteSubscriber = asyncHandler(async (req, res) => {
  await Newsletter.findByIdAndDelete(req.params.id);
  res.json({ message: "Subscriber removed" });
});

module.exports = { subscribe, getSubscribers, deleteSubscriber };
