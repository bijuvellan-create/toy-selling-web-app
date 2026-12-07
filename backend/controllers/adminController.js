const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Category = require("../models/Category");
const CustomerRequirement = require("../models/CustomerRequirement");
const ContactMessage = require("../models/ContactMessage");
const Newsletter = require("../models/Newsletter");
const asyncHandler = require("../utils/asyncHandler");
const { escapeRegex } = require("../utils/helpers");

const monthStart = (monthsBack = 0) => {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsBack);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
};

const salesByMonth = (fromDate, limit = 12) =>
  Order.aggregate([
    { $match: { createdAt: { $gte: fromDate }, orderStatus: { $ne: "Cancelled" } } },
    {
      $group: {
        _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
        revenue: { $sum: "$total" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
    { $limit: limit },
  ]);

const registrationsByMonth = (fromDate, limit = 12) =>
  User.aggregate([
    { $match: { role: "customer", createdAt: { $gte: fromDate } } },
    {
      $group: {
        _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
        customers: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
    { $limit: limit },
  ]);

const topProducts = (limit = 6) =>
  Order.aggregate([
    { $match: { orderStatus: { $ne: "Cancelled" } } },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        name: { $first: "$items.name" },
        image: { $first: "$items.image" },
        units: { $sum: "$items.quantity" },
        revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
      },
    },
    { $sort: { units: -1 } },
    { $limit: limit },
  ]);

// @desc    Admin dashboard overview
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const sixMonthsAgo = monthStart(5);

  const [
    totalCustomers,
    totalProducts,
    totalOrders,
    revenueAgg,
    pendingOrders,
    completedOrders,
    newEnquiries,
    newMessages,
    newsletterCount,
    lowStockCount,
    totalCategories,
    monthlySales,
    statusCounts,
    recentOrders,
    recentRequirements,
    lowStock,
    bestSellers,
  ] = await Promise.all([
    User.countDocuments({ role: "customer" }),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { paymentStatus: "paid", orderStatus: { $ne: "Cancelled" } } },
      { $group: { _id: null, sum: { $sum: "$total" } } },
    ]),
    Order.countDocuments({ orderStatus: { $in: ["Pending", "Confirmed", "Processing"] } }),
    Order.countDocuments({ orderStatus: "Delivered" }),
    CustomerRequirement.countDocuments({ status: "New" }),
    ContactMessage.countDocuments({ status: "new" }),
    Newsletter.countDocuments({ isActive: true }),
    Product.countDocuments({ isActive: true, stock: { $lte: 5 } }),
    Category.countDocuments({ isActive: true }),
    salesByMonth(sixMonthsAgo),
    Order.aggregate([{ $group: { _id: "$orderStatus", count: { $sum: 1 } } }]),
    Order.find().sort({ createdAt: -1 }).limit(6),
    CustomerRequirement.find().sort({ createdAt: -1 }).limit(5),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .select("name images stock slug")
      .limit(5),
    topProducts(5),
  ]);

  const avgOrderValue = totalOrders
    ? Math.round((revenueAgg[0]?.sum || 0) / Math.max(1, await Order.countDocuments({ paymentStatus: "paid" })))
    : 0;

  res.json({
    stats: {
      totalCustomers,
      totalProducts,
      totalOrders,
      totalRevenue: revenueAgg[0]?.sum || 0,
      pendingOrders,
      completedOrders,
      newEnquiries,
      newMessages,
      newsletterCount,
      lowStockCount,
      totalCategories,
      avgOrderValue,
    },
    monthlySales,
    statusCounts: Object.fromEntries(statusCounts.map((s) => [s._id, s.count])),
    recentOrders,
    recentRequirements,
    lowStock,
    bestSellers,
  });
});

// @desc    Admin: list customers with spend + order counts
// @route   GET /api/admin/customers
// @access  Private/Admin
const getCustomers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const filter = { role: "customer" };

  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), "i");
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }, { "addresses.city": rx }];
  }
  if (req.query.status === "active") filter.isActive = true;
  if (req.query.status === "inactive") filter.isActive = false;

  const [customers, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);

  const ids = customers.map((c) => c._id);
  const spend = await Order.aggregate([
    { $match: { user: { $in: ids }, orderStatus: { $ne: "Cancelled" } } },
    {
      $group: {
        _id: "$user",
        orderCount: { $sum: 1 },
        totalSpent: { $sum: { $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$total", 0] } },
        lastOrderAt: { $max: "$createdAt" },
      },
    },
  ]);
  const spendMap = Object.fromEntries(spend.map((s) => [String(s._id), s]));

  res.json({
    customers: customers.map((c) => {
      const stats = spendMap[String(c._id)] || {};
      return {
        ...c.toSafeJSON(),
        orderCount: stats.orderCount || 0,
        totalSpent: stats.totalSpent || 0,
        lastOrderAt: stats.lastOrderAt || null,
      };
    }),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
});

// @desc    Admin: single customer with orders
// @route   GET /api/admin/customers/:id
// @access  Private/Admin
const getCustomer = asyncHandler(async (req, res) => {
  const customer = await User.findById(req.params.id);
  if (!customer) {
    res.status(404);
    throw new Error("Customer not found");
  }

  const orders = await Order.find({ user: customer._id }).sort({ createdAt: -1 });
  const totalSpent = orders
    .filter((o) => o.paymentStatus === "paid" && o.orderStatus !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  res.json({
    customer: customer.toSafeJSON(),
    orders,
    stats: {
      orderCount: orders.length,
      totalSpent,
      delivered: orders.filter((o) => o.orderStatus === "Delivered").length,
      cancelled: orders.filter((o) => o.orderStatus === "Cancelled").length,
    },
  });
});

// @desc    Admin: activate/deactivate a customer
// @route   PUT /api/admin/customers/:id/status
// @access  Private/Admin
const toggleCustomerStatus = asyncHandler(async (req, res) => {
  const customer = await User.findById(req.params.id);
  if (!customer) {
    res.status(404);
    throw new Error("Customer not found");
  }
  if (customer.role === "admin") {
    res.status(400);
    throw new Error("Admin accounts cannot be deactivated here");
  }

  customer.isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : !customer.isActive;
  await customer.save({ validateBeforeSave: false });

  res.json({
    message: customer.isActive ? "Customer account activated" : "Customer account deactivated",
    customer: customer.toSafeJSON(),
  });
});

// @desc    Admin: reports data
// @route   GET /api/admin/reports
// @access  Private/Admin
const getReports = asyncHandler(async (req, res) => {
  const yearAgo = monthStart(11);

  const [monthlySales, monthlyRegistrations, bestSellers, statusCounts, revenueAgg, orderCount, pendingList] =
    await Promise.all([
      salesByMonth(yearAgo),
      registrationsByMonth(yearAgo),
      topProducts(8),
      Order.aggregate([{ $group: { _id: "$orderStatus", count: { $sum: 1 } } }]),
      Order.aggregate([
        { $match: { paymentStatus: "paid", orderStatus: { $ne: "Cancelled" } } },
        { $group: { _id: null, sum: { $sum: "$total" }, count: { $sum: 1 } } },
      ]),
      Order.countDocuments(),
      Order.find({ orderStatus: { $in: ["Pending", "Confirmed", "Processing"] } })
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

  res.json({
    monthlySales,
    monthlyRegistrations,
    bestSellers,
    statusCounts: Object.fromEntries(statusCounts.map((s) => [s._id, s.count])),
    totalRevenue: revenueAgg[0]?.sum || 0,
    paidOrders: revenueAgg[0]?.count || 0,
    totalOrders: orderCount,
    pendingOrders: pendingList,
  });
});

module.exports = {
  getDashboardStats,
  getCustomers,
  getCustomer,
  toggleCustomerStatus,
  getReports,
};
