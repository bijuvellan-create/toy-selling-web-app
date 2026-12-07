import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../lib/api";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

const CartContext = createContext(null);
const GUEST_ITEMS_KEY = "playnest_guest_cart";
const GUEST_COUPON_KEY = "playnest_guest_coupon";
const FREE_SHIPPING_THRESHOLD = 999;
const SHIPPING_FEE = 79;

const readGuestItems = () => {
  try {
    const value = JSON.parse(localStorage.getItem(GUEST_ITEMS_KEY) || "[]");
    return Array.isArray(value) ? value.filter((i) => i?.product?._id) : [];
  } catch {
    return [];
  }
};

const readGuestCoupon = () => {
  try {
    return JSON.parse(localStorage.getItem(GUEST_COUPON_KEY) || "null");
  } catch {
    return null;
  }
};

const computeSummary = (items, coupon = null) => {
  const subtotal = items.reduce((sum, i) => sum + (i.product.finalPrice || i.product.price || 0) * i.quantity, 0);
  let discount = 0;

  if (coupon && subtotal > 0) {
    const value = Number(coupon.discountValue) || 0;
    discount =
      coupon.discountType === "percentage" ? Math.round((subtotal * value) / 100) : Math.round(value);
    if (Number(coupon.maxDiscount) > 0) discount = Math.min(discount, Number(coupon.maxDiscount));
    discount = Math.min(discount, subtotal);
  }

  const shippingFee = subtotal - discount >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FEE;
  return {
    subtotal,
    discount,
    shippingFee,
    total: Math.max(0, subtotal - discount + shippingFee),
    coupon,
    couponError: null,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  };
};

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(() => computeSummary([]));
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const mapServerCart = useCallback((cart) => {
    setItems(cart?.items || []);
    setSummary({
      ...computeSummary([]),
      ...(cart?.summary || {}),
      freeShippingThreshold: cart?.summary?.freeShippingThreshold || FREE_SHIPPING_THRESHOLD,
    });
  }, []);

  const setGuestState = useCallback((nextItems, coupon = readGuestCoupon()) => {
    setItems(nextItems);
    setSummary(computeSummary(nextItems, coupon));
    localStorage.setItem(GUEST_ITEMS_KEY, JSON.stringify(nextItems));
  }, []);

  const refresh = useCallback(async () => {
    if (!user) {
      const guest = readGuestItems();
      setGuestState(guest, readGuestCoupon());
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get("/cart");
      mapServerCart(data.cart);
    } catch {
      // A network failure should not wipe the visible cart.
    } finally {
      setLoading(false);
    }
  }, [user, mapServerCart, setGuestState]);

  // Sync guest items into the account cart after sign-in, then load the server cart.
  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;

    const sync = async () => {
      if (!user) {
        setGuestState(readGuestItems(), readGuestCoupon());
        return;
      }

      setLoading(true);
      try {
        const guest = readGuestItems();
        if (guest.length > 0) {
          for (const item of guest) {
            try {
              await api.post("/cart", { productId: item.product._id, quantity: item.quantity });
            } catch {
              /* Skip unavailable items silently while merging. */
            }
          }
          localStorage.removeItem(GUEST_ITEMS_KEY);
          localStorage.removeItem(GUEST_COUPON_KEY);
          if (!cancelled) toast.success("Your cart has been saved to your account");
        }
        const { data } = await api.get("/cart");
        if (!cancelled) mapServerCart(data.cart);
      } catch {
        if (!cancelled) toast.error("Could not sync your cart. Please refresh.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    sync();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id, authLoading]);

  const addToCart = useCallback(
    async (product, quantity = 1) => {
      const qty = Math.max(1, Number(quantity) || 1);

      if (user) {
        const { data } = await api.post("/cart", { productId: product._id, quantity: qty });
        mapServerCart(data.cart);
        toast.success(`${product.name} added to your cart`);
        setDrawerOpen(true);
        return;
      }

      const guest = readGuestItems();
      const existing = guest.find((i) => i.product._id === product._id);
      const stock = Number(product.stock) || 0;

      if (existing) {
        if (existing.quantity + qty > stock) {
          throw new Error(`Only ${stock} left in stock`);
        }
        existing.quantity += qty;
      } else {
        guest.push({
          product: {
            _id: product._id,
            name: product.name,
            slug: product.slug,
            images: product.images,
            price: product.price,
            finalPrice: product.finalPrice || product.price,
            stock,
          },
          quantity: Math.min(qty, stock),
        });
      }

      setGuestState(guest, readGuestCoupon());
      toast.success(`${product.name} added to your cart`);
      setDrawerOpen(true);
    },
    [user, mapServerCart, setGuestState, toast]
  );

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      const qty = Math.max(1, Number(quantity) || 1);
      if (user) {
        const { data } = await api.put(`/cart/${productId}`, { quantity: qty });
        mapServerCart(data.cart);
        return;
      }
      const guest = readGuestItems();
      const item = guest.find((i) => i.product._id === productId);
      if (!item) return;
      if (qty > Number(item.product.stock || 0)) {
        throw new Error(`Only ${item.product.stock} left in stock`);
      }
      item.quantity = qty;
      setGuestState(guest, readGuestCoupon());
    },
    [user, mapServerCart, setGuestState]
  );

  const removeItem = useCallback(
    async (productId) => {
      if (user) {
        const { data } = await api.delete(`/cart/${productId}`);
        mapServerCart(data.cart);
      } else {
        const guest = readGuestItems().filter((i) => i.product._id !== productId);
        setGuestState(guest, readGuestCoupon());
      }
      toast.info("Item removed from cart");
    },
    [user, mapServerCart, setGuestState, toast]
  );

  const applyCoupon = useCallback(
    async (code) => {
      const cleaned = code.trim().toUpperCase();
      if (!cleaned) throw new Error("Enter a coupon code");

      if (user) {
        const { data } = await api.post("/cart/coupon", { code: cleaned });
        mapServerCart(data.cart);
        toast.success(data.message);
        return;
      }

      const subtotal = items.reduce((sum, i) => sum + (i.product.finalPrice || 0) * i.quantity, 0);
      const { data } = await api.post("/coupons/validate", { code: cleaned, subtotal });
      const coupon = { ...data.coupon, maxDiscount: data.coupon.maxDiscount };
      localStorage.setItem(GUEST_COUPON_KEY, JSON.stringify(coupon));
      setSummary(computeSummary(items, coupon));
      toast.success(data.message);
    },
    [user, items, mapServerCart, toast]
  );

  const removeCoupon = useCallback(async () => {
    if (user) {
      const { data } = await api.delete("/cart/coupon");
      mapServerCart(data.cart);
    } else {
      localStorage.removeItem(GUEST_COUPON_KEY);
      setSummary(computeSummary(items, null));
    }
    toast.info("Coupon removed");
  }, [user, items, mapServerCart, toast]);

  const clearCart = useCallback(async () => {
    if (user) {
      const { data } = await api.delete("/cart");
      mapServerCart(data.cart);
    } else {
      setGuestState([]);
      localStorage.removeItem(GUEST_COUPON_KEY);
    }
  }, [user, mapServerCart, setGuestState]);

  const count = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  const value = useMemo(
    () => ({
      items,
      summary,
      count,
      loading,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      addToCart,
      updateQuantity,
      removeItem,
      applyCoupon,
      removeCoupon,
      clearCart,
      refresh,
    }),
    [items, summary, count, loading, drawerOpen, addToCart, updateQuantity, removeItem, applyCoupon, removeCoupon, clearCart, refresh]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
