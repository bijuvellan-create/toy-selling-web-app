const mongoose = require("mongoose");

const customerRequirementSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    requestedProduct: { type: String, required: true, trim: true },
    category: { type: String, default: "Any category", trim: true },
    requirements: { type: String, required: true, trim: true, maxlength: 2000 },
    budget: { type: Number, default: 0, min: 0 },
    preferredDeliveryDate: { type: Date, default: null },
    notes: { type: String, default: "", maxlength: 1000 },
    status: {
      type: String,
      enum: ["New", "Contacted", "In Progress", "Completed", "Rejected"],
      default: "New",
      index: true,
    },
    adminNotes: { type: String, default: "", maxlength: 2000 },
    source: { type: String, enum: ["contact-form", "product-enquiry", "special-request"], default: "special-request" },
  },
  { timestamps: true }
);

customerRequirementSchema.index({ createdAt: -1 });
customerRequirementSchema.index({ email: 1, requestedProduct: 1 });

module.exports = mongoose.model("CustomerRequirement", customerRequirementSchema);
