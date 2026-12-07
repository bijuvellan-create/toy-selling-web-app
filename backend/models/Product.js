const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    sku: { type: String, unique: true, sparse: true, trim: true },
    shortDescription: { type: String, trim: true, default: "" },
    description: { type: String, required: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    images: {
      type: [String],
      default: [],
      validate: [(arr) => arr.length <= 8, "A product can have at most 8 images"],
    },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, default: 0, min: 0 },
    finalPrice: { type: Number, index: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    specs: {
      type: [{ label: String, value: String }],
      default: [],
    },
    ageRange: { type: String, default: "3+ years" },
    brand: { type: String, default: "PlayNest" },
    tags: { type: [String], default: [] },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

productSchema.pre("save", function (next) {
  const discounted = Number(this.discountPrice) || 0;
  this.finalPrice = discounted > 0 && discounted < this.price ? discounted : this.price;
  next();
});

productSchema.virtual("discountPercent").get(function () {
  if (!this.discountPrice || this.discountPrice >= this.price) return 0;
  return Math.round(((this.price - this.discountPrice) / this.price) * 100);
});

productSchema.virtual("inStock").get(function () {
  return this.stock > 0;
});

productSchema.index({ name: "text", description: "text", tags: "text" });

module.exports = mongoose.model("Product", productSchema);
