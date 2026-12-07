const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const ctrl = require("../controllers/productController");
const { protect, adminOnly, optionalAuth } = require("../middleware/auth");
const validate = require("../middleware/validate");

router.get("/admin/all", protect, adminOnly, ctrl.getAdminProducts);

router.get("/", ctrl.getProducts);
router.get("/:identifier", ctrl.getProduct);

const productValidators = [
  body("name").trim().isLength({ min: 2 }).withMessage("Product name is required"),
  body("description").trim().isLength({ min: 10 }).withMessage("Add a description of at least 10 characters"),
  body("price").isFloat({ min: 0 }).withMessage("Enter a valid price"),
  body("stock").isInt({ min: 0 }).withMessage("Enter a valid stock quantity"),
];

router.post("/", protect, adminOnly, productValidators, validate, ctrl.createProduct);
router.put("/:id", protect, adminOnly, ctrl.updateProduct);
router.delete("/:id", protect, adminOnly, ctrl.deleteProduct);

router.post(
  "/:id/reviews",
  protect,
  [
    body("rating").isInt({ min: 1, max: 5 }).withMessage("Choose a rating from 1 to 5"),
    body("comment").trim().isLength({ min: 3, max: 1200 }).withMessage("Write a short review"),
  ],
  validate,
  ctrl.addReview
);
router.delete("/:id/reviews/:reviewId", protect, ctrl.deleteReview);

module.exports = router;
