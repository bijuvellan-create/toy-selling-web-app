const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/adminController");
const { protect, adminOnly } = require("../middleware/auth");

router.use(protect, adminOnly);

router.get("/stats", ctrl.getDashboardStats);
router.get("/customers", ctrl.getCustomers);
router.get("/customers/:id", ctrl.getCustomer);
router.put("/customers/:id/status", ctrl.toggleCustomerStatus);
router.get("/reports", ctrl.getReports);

module.exports = router;
