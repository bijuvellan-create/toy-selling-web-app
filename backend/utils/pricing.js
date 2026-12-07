const FREE_SHIPPING_THRESHOLD = 999;
const SHIPPING_FEE = 79;

const round = (value) => Math.max(0, Math.round(Number(value) || 0));

const getShippingFee = (amountAfterDiscount) =>
  amountAfterDiscount >= FREE_SHIPPING_THRESHOLD || amountAfterDiscount <= 0 ? 0 : SHIPPING_FEE;

/**
 * Calculates a coupon discount for a subtotal.
 * Returns a human readable reason when the coupon cannot be applied.
 */
const calculateCouponDiscount = (coupon, subtotal) => {
  if (!coupon) return { discount: 0, reason: null };

  if (!coupon.isActive) return { discount: 0, reason: "This coupon is no longer active" };
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date())
    return { discount: 0, reason: "This coupon has expired" };
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit)
    return { discount: 0, reason: "This coupon has reached its usage limit" };
  if (subtotal < coupon.minOrderValue)
    return {
      discount: 0,
      reason: `Add items worth ₹${coupon.minOrderValue - subtotal} more to use this coupon`,
    };

  let discount =
    coupon.discountType === "percentage"
      ? Math.round((subtotal * coupon.discountValue) / 100)
      : coupon.discountValue;

  if (coupon.maxDiscount > 0) discount = Math.min(discount, coupon.maxDiscount);

  return { discount: Math.min(round(discount), subtotal), reason: null };
};

const buildTotals = ({ subtotal, discount = 0, coupon = null }) => {
  const safeSubtotal = round(subtotal);
  let finalDiscount = round(discount);
  let couponError = null;

  if (coupon) {
    const result = calculateCouponDiscount(coupon, safeSubtotal);
    finalDiscount = result.discount;
    couponError = result.reason;
  }

  const shippingFee = getShippingFee(safeSubtotal - finalDiscount);
  const total = Math.max(0, safeSubtotal - finalDiscount + shippingFee);

  return {
    subtotal: safeSubtotal,
    discount: finalDiscount,
    shippingFee,
    total,
    couponError,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  };
};

module.exports = {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
  round,
  getShippingFee,
  calculateCouponDiscount,
  buildTotals,
};
