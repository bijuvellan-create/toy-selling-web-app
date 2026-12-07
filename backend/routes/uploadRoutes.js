const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const { protect, adminOnly } = require("../middleware/auth");

// @desc    Upload product images
// @route   POST /api/uploads
// @access  Private/Admin
router.post("/", protect, adminOnly, upload.array("images", 6), (req, res) => {
  const files = req.files || [];
  if (files.length === 0) {
    res.status(400);
    throw new Error("Please choose at least one image");
  }
  res.status(201).json({
    message: `${files.length} image(s) uploaded`,
    urls: files.map((f) => `/uploads/${f.filename}`),
  });
});

module.exports = router;
