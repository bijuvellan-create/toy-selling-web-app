const Product = require("../models/Product");
const Category = require("../models/Category");
const Review = require("../models/Review");
const Cart = require("../models/Cart");
const asyncHandler = require("../utils/asyncHandler");
const { slugify, escapeRegex } = require("../utils/helpers");

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  "price-asc": { finalPrice: 1 },
  "price-desc": { finalPrice: -1 },
  rating: { rating: -1, numReviews: -1 },
  popular: { numReviews: -1, rating: -1 },
  name: { name: 1 },
};

const buildFilter = async (query, { includeInactive = false } = {}) => {
  const filter = {};
  if (!includeInactive) {
    filter.isActive = true;
    filter.stock = { $gt: 0 };
  }

  if (query.search) {
    const rx = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [{ name: rx }, { tags: rx }, { description: rx }, { brand: rx }];
  }

  if (query.category && query.category !== "all") {
    let categoryId = query.category;
    if (!categoryId.match(/^[0-9a-fA-F]{24}$/)) {
      const category = await Category.findOne({ slug: categoryId });
      categoryId = category?._id;
    }
    if (!categoryId) return { filter: { _id: null }, category: null };
    filter.category = categoryId;
  }

  if (query.minPrice || query.maxPrice) {
    filter.finalPrice = {};
    if (query.minPrice) filter.finalPrice.$gte = Number(query.minPrice);
    if (query.maxPrice) filter.finalPrice.$lte = Number(query.maxPrice);
  }

  if (query.rating) filter.rating = { $gte: Number(query.rating) };
  if (query.featured === "true") filter.isFeatured = true;
  if (query.bestSeller === "true") filter.isBestSeller = true;
  if (query.inStock === "true") filter.stock = { $gt: 0 };

  return { filter };
};

// @desc    List products with search, filters, sort and pagination
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(req.query.limit) || 12));
  const { filter } = await buildFilter(req.query);
  const sort = SORT_OPTIONS[req.query.sort] || SORT_OPTIONS.newest;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({
    products,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    total,
    limit,
  });
});

// @desc    Admin product list (includes inactive/out of stock)
// @route   GET /api/products/admin/all
// @access  Private/Admin
const getAdminProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const { filter } = await buildFilter(req.query, { includeInactive: true });

  if (req.query.status === "active") filter.isActive = true;
  if (req.query.status === "inactive") filter.isActive = false;
  if (req.query.status === "low-stock") filter.stock = { $lte: 5 };

  const sort = SORT_OPTIONS[req.query.sort] || SORT_OPTIONS.newest;
  const [products, total] = await Promise.all([
    Product.find(filter).populate("category", "name slug").sort(sort).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({ products, total, page, pages: Math.max(1, Math.ceil(total / limit)), limit });
});

// @desc    Get one product by id or slug
// @route   GET /api/products/:identifier
// @access  Public
const getProduct = asyncHandler(async (req, res) => {
  const { identifier } = req.params;
  const byId = identifier.match(/^[0-9a-fA-F]{24}$/);
  const product = await Product.findOne(byId ? { _id: identifier } : { slug: identifier }).populate(
    "category",
    "name slug"
  );

  if (!product || !product.isActive) {
    res.status(404);
    throw new Error("This toy could not be found");
  }

  const [reviews, related] = await Promise.all([
    Review.find({ product: product._id }).sort({ createdAt: -1 }).limit(30),
    Product.find({
      _id: { $ne: product._id },
      category: product.category?._id || product.category,
      isActive: true,
      stock: { $gt: 0 },
    })
      .sort({ rating: -1 })
      .limit(4),
  ]);

  res.json({ product, reviews, related });
});

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
  const body = req.body;
  const category = await Category.findById(body.category);
  if (!category) {
    res.status(400);
    throw new Error("Please choose a valid category");
  }

  let baseSlug = slugify(body.name);
  let slug = baseSlug;
  let counter = 2;
  while (await Product.exists({ slug })) slug = `${baseSlug}-${counter++}`;

  const product = new Product({
    name: body.name,
    slug,
    sku: body.sku || `PN-${Date.now().toString().slice(-7)}`,
    shortDescription: body.shortDescription || "",
    description: body.description,
    category: category._id,
    images: Array.isArray(body.images) ? body.images.filter(Boolean).slice(0, 8) : [],
    price: Number(body.price),
    discountPrice: Number(body.discountPrice) || 0,
    stock: Number(body.stock) || 0,
    specs: Array.isArray(body.specs) ? body.specs.filter((s) => s.label && s.value) : [],
    ageRange: body.ageRange || "3+ years",
    brand: body.brand || "PlayNest",
    tags: Array.isArray(body.tags) ? body.tags : String(body.tags || "").split(",").map((t) => t.trim()).filter(Boolean),
    isFeatured: Boolean(body.isFeatured),
    isBestSeller: Boolean(body.isBestSeller),
    isActive: body.isActive !== false,
  });

  await product.save();
  await product.populate("category", "name slug");
  res.status(201).json({ message: "Product created", product });
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  const body = req.body;
  const fields = [
    "name",
    "description",
    "shortDescription",
    "sku",
    "ageRange",
    "brand",
  ];
  fields.forEach((f) => {
    if (body[f] !== undefined) product[f] = body[f];
  });

  if (body.category) {
    const category = await Category.findById(body.category);
    if (!category) {
      res.status(400);
      throw new Error("Please choose a valid category");
    }
    product.category = category._id;
  }

  if (body.price !== undefined) product.price = Number(body.price);
  if (body.discountPrice !== undefined) product.discountPrice = Number(body.discountPrice) || 0;
  if (body.stock !== undefined) product.stock = Math.max(0, Number(body.stock));
  if (body.images !== undefined) product.images = (body.images || []).filter(Boolean).slice(0, 8);
  if (body.specs !== undefined)
    product.specs = (body.specs || []).filter((s) => s.label && s.value);
  if (body.tags !== undefined)
    product.tags = Array.isArray(body.tags)
      ? body.tags
      : String(body.tags).split(",").map((t) => t.trim()).filter(Boolean);
  if (body.isFeatured !== undefined) product.isFeatured = Boolean(body.isFeatured);
  if (body.isBestSeller !== undefined) product.isBestSeller = Boolean(body.isBestSeller);
  if (body.isActive !== undefined) product.isActive = Boolean(body.isActive);

  await product.save();
  await product.populate("category", "name slug");
  res.json({ message: "Product updated", product });
});

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  await Promise.all([
    product.deleteOne(),
    Review.deleteMany({ product: product._id }),
    Cart.updateMany({}, { $pull: { items: { product: product._id } } }),
  ]);

  res.json({ message: "Product deleted" });
});

// @desc    Add or update a review for a product
// @route   POST /api/products/:id/reviews
// @access  Private
const addReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  const existing = await Review.findOne({ product: product._id, user: req.user._id });
  if (existing) {
    res.status(400);
    throw new Error("You have already reviewed this toy");
  }

  const review = await Review.create({
    product: product._id,
    user: req.user._id,
    name: req.user.name,
    rating: Number(req.body.rating),
    comment: req.body.comment,
  });

  const stats = await Review.aggregate([
    { $match: { product: product._id } },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);

  product.rating = Math.round((stats[0]?.avg || 0) * 10) / 10;
  product.numReviews = stats[0]?.count || 0;
  await product.save({ validateBeforeSave: false });

  res.status(201).json({ message: "Thanks for your review!", review, rating: product.rating, numReviews: product.numReviews });
});

// @desc    Delete own review (or any review as admin)
// @route   DELETE /api/products/:id/reviews/:reviewId
// @access  Private
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.reviewId);
  if (!review) {
    res.status(404);
    throw new Error("Review not found");
  }
  if (review.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    res.status(403);
    throw new Error("You can only delete your own review");
  }

  await review.deleteOne();
  const stats = await Review.aggregate([
    { $match: { product: review.product } },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await Product.findByIdAndUpdate(review.product, {
    rating: Math.round((stats[0]?.avg || 0) * 10) / 10,
    numReviews: stats[0]?.count || 0,
  });

  res.json({ message: "Review deleted" });
});

module.exports = {
  getProducts,
  getAdminProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  addReview,
  deleteReview,
};
