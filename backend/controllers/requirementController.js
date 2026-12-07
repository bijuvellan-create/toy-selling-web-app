const CustomerRequirement = require("../models/CustomerRequirement");
const asyncHandler = require("../utils/asyncHandler");
const { escapeRegex } = require("../utils/helpers");

// @desc    Submit a special toy request / product enquiry
// @route   POST /api/requirements
// @access  Public
const createRequirement = asyncHandler(async (req, res) => {
  const body = req.body;
  const requirement = await CustomerRequirement.create({
    user: req.user?._id || null,
    name: body.name,
    email: body.email,
    phone: body.phone,
    requestedProduct: body.requestedProduct,
    category: body.category || "Any category",
    requirements: body.requirements,
    budget: Number(body.budget) || 0,
    preferredDeliveryDate: body.preferredDeliveryDate || null,
    notes: body.notes || "",
    source: body.source || "special-request",
  });

  res.status(201).json({
    message: "Thank you! Our toy experts will contact you within 24 hours.",
    requirement: { _id: requirement._id, status: requirement.status },
  });
});

// @desc    Get the signed-in customer's requests
// @route   GET /api/requirements/my
// @access  Private
const getMyRequirements = asyncHandler(async (req, res) => {
  const requirements = await CustomerRequirement.find({
    $or: [{ user: req.user._id }, { email: req.user.email }],
  }).sort({ createdAt: -1 });
  res.json({ requirements });
});

// @desc    Admin: list requirements
// @route   GET /api/requirements
// @access  Private/Admin
const getRequirements = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const filter = {};

  if (req.query.status && req.query.status !== "all") filter.status = req.query.status;
  if (req.query.category && req.query.category !== "all") filter.category = req.query.category;
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), "i");
    filter.$or = [
      { name: rx },
      { email: rx },
      { phone: rx },
      { requestedProduct: rx },
      { requirements: rx },
    ];
  }

  const [requirements, total] = await Promise.all([
    CustomerRequirement.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    CustomerRequirement.countDocuments(filter),
  ]);

  const counts = await CustomerRequirement.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);

  res.json({
    requirements,
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    counts: Object.fromEntries(counts.map((c) => [c._id, c.count])),
  });
});

// @desc    Admin: get one requirement
// @route   GET /api/requirements/:id
// @access  Private/Admin
const getRequirement = asyncHandler(async (req, res) => {
  const requirement = await CustomerRequirement.findById(req.params.id);
  if (!requirement) {
    res.status(404);
    throw new Error("Enquiry not found");
  }
  res.json({ requirement });
});

// @desc    Admin: update status / internal notes
// @route   PUT /api/requirements/:id
// @access  Private/Admin
const updateRequirement = asyncHandler(async (req, res) => {
  const requirement = await CustomerRequirement.findById(req.params.id);
  if (!requirement) {
    res.status(404);
    throw new Error("Enquiry not found");
  }

  const statuses = ["New", "Contacted", "In Progress", "Completed", "Rejected"];
  if (req.body.status !== undefined) {
    if (!statuses.includes(req.body.status)) {
      res.status(400);
      throw new Error("Invalid enquiry status");
    }
    requirement.status = req.body.status;
  }
  if (req.body.adminNotes !== undefined) requirement.adminNotes = req.body.adminNotes;

  await requirement.save();
  res.json({ message: "Enquiry updated", requirement });
});

// @desc    Admin: delete requirement
// @route   DELETE /api/requirements/:id
// @access  Private/Admin
const deleteRequirement = asyncHandler(async (req, res) => {
  const requirement = await CustomerRequirement.findById(req.params.id);
  if (!requirement) {
    res.status(404);
    throw new Error("Enquiry not found");
  }
  await requirement.deleteOne();
  res.json({ message: "Enquiry deleted" });
});

module.exports = {
  createRequirement,
  getMyRequirements,
  getRequirements,
  getRequirement,
  updateRequirement,
  deleteRequirement,
};
