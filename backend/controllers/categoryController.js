const Category = require("../models/Category");
const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");
const { slugify } = require("../utils/helpers");

// @desc    List categories (with active product counts)
// @route   GET /api/categories
// @access  Public
const getCategories = asyncHandler(async (req, res) => {
  const includeInactive = req.query.all === "true" && req.user?.role === "admin";
  const filter = includeInactive ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ sortOrder: 1, name: 1 });

  const counts = await Product.aggregate([
    { $match: { isActive: true, stock: { $gt: 0 } } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));

  res.json({
    categories: categories.map((c) => ({ ...c.toObject(), productCount: countMap[String(c._id)] || 0 })),
  });
});

// @desc    Get single category
// @route   GET /api/categories/:identifier
// @access  Public
const getCategory = asyncHandler(async (req, res) => {
  const { identifier } = req.params;
  const byId = identifier.match(/^[0-9a-fA-F]{24}$/);
  const category = await Category.findOne(byId ? { _id: identifier } : { slug: identifier });
  if (!category) {
    res.status(404);
    throw new Error("Category not found");
  }
  res.json({ category });
});

// @desc    Create category
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = asyncHandler(async (req, res) => {
  const { name, tagline, description, image, icon, color, sortOrder, isActive } = req.body;
  const slug = slugify(name);
  if (await Category.exists({ slug })) {
    res.status(409);
    throw new Error("A category with this name already exists");
  }

  const category = await Category.create({
    name,
    slug,
    tagline: tagline || "",
    description: description || "",
    image: image || "",
    icon: icon || "🧸",
    color: color || "#F2E9DA",
    sortOrder: Number(sortOrder) || 0,
    isActive: isActive !== false,
  });

  res.status(201).json({ message: "Category created", category });
});

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error("Category not found");
  }

  ["name", "tagline", "description", "image", "icon", "color"].forEach((f) => {
    if (req.body[f] !== undefined) category[f] = req.body[f];
  });
  if (req.body.sortOrder !== undefined) category.sortOrder = Number(req.body.sortOrder) || 0;
  if (req.body.isActive !== undefined) category.isActive = Boolean(req.body.isActive);
  if (req.body.name) category.slug = slugify(req.body.name);

  await category.save();
  res.json({ message: "Category updated", category });
});

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error("Category not found");
  }

  const productCount = await Product.countDocuments({ category: category._id });
  if (productCount > 0) {
    res.status(400);
    throw new Error(`This category still has ${productCount} product(s). Move or delete them first.`);
  }

  await category.deleteOne();
  res.json({ message: "Category deleted" });
});

module.exports = { getCategories, getCategory, createCategory, updateCategory, deleteCategory };
