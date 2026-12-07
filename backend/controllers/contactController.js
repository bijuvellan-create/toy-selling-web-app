const ContactMessage = require("../models/ContactMessage");
const asyncHandler = require("../utils/asyncHandler");
const { escapeRegex } = require("../utils/helpers");

// @desc    Submit a contact message
// @route   POST /api/contact
// @access  Public
const createMessage = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  const contact = await ContactMessage.create({
    user: req.user?._id || null,
    name,
    email,
    phone: phone || "",
    subject,
    message,
  });

  res.status(201).json({
    message: "Thanks for reaching out! We'll reply within one business day.",
    contact: { _id: contact._id, status: contact.status },
  });
});

// @desc    Admin: list contact messages
// @route   GET /api/contact
// @access  Private/Admin
const getMessages = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const filter = {};

  if (req.query.status && req.query.status !== "all") filter.status = req.query.status;
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), "i");
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }, { subject: rx }, { message: rx }];
  }

  const [messages, total, newCount] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    ContactMessage.countDocuments(filter),
    ContactMessage.countDocuments({ status: "new" }),
  ]);

  res.json({ messages, total, page, pages: Math.max(1, Math.ceil(total / limit)), newCount });
});

// @desc    Admin: update message status/notes
// @route   PUT /api/contact/:id
// @access  Private/Admin
const updateMessage = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findById(req.params.id);
  if (!message) {
    res.status(404);
    throw new Error("Message not found");
  }

  if (req.body.status !== undefined) {
    if (!["new", "read", "replied", "archived"].includes(req.body.status)) {
      res.status(400);
      throw new Error("Invalid message status");
    }
    message.status = req.body.status;
  }
  if (req.body.adminNotes !== undefined) message.adminNotes = req.body.adminNotes;

  await message.save();
  res.json({ message: "Message updated", contact: message });
});

// @desc    Admin: delete message
// @route   DELETE /api/contact/:id
// @access  Private/Admin
const deleteMessage = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findById(req.params.id);
  if (!message) {
    res.status(404);
    throw new Error("Message not found");
  }
  await message.deleteOne();
  res.json({ message: "Message deleted" });
});

module.exports = { createMessage, getMessages, updateMessage, deleteMessage };
