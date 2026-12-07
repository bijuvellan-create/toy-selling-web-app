import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Lock, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { resolveImage } from "../lib/api";
import { inr } from "../lib/format";
import QuantityStepper from "./QuantityStepper";
import { EmptyState } from "./Loaders";

export default function CartDrawer() {
  const { drawerOpen, closeDrawer, items, summary, count, updateQuantity, removeItem, loading } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const go = (path) => {
    closeDrawer();
    navigate(path);
  };

  const remaining = Math.max(0, (summary.freeShippingThreshold || 999) - (summary.subtotal - summary.discount));
  const progress = Math.min(100, ((summary.subtotal - summary.discount) / (summary.freeShippingThreshold || 999)) * 100);

  if (!drawerOpen) return null;

  return (
    <div className="fixed inset-0 z-[85]">
      <button
        type="button"
        className="absolute inset-0 bg-navy-950/55 backdrop-blur-[2px]"
        onClick={closeDrawer}
        aria-label="Close cart"
      />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-[440px] animate-[fadeIn_0.25s_ease-out] flex-col bg-cream shadow-lift">
        <div className="flex items-center justify-between border-b border-navy-900/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-cream">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-lg leading-none text-navy-900">Your cart</p>
              <p className="mt-1 text-[10.5px] font-semibold uppercase tracking-wider text-navy-400">
                {count} {count === 1 ? "item" : "items"}
              </p>
            </div>
          </div>
          <button type="button" onClick={closeDrawer} className="rounded-full p-2 text-navy-500 transition hover:bg-navy-900/5 hover:text-navy-900" aria-label="Close cart">
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-navy-900/[0.07] bg-white px-5 py-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-navy-600">
              <Truck className="h-3.5 w-3.5 text-gold-600" />
              {remaining > 0 ? (
                <>Add <strong className="text-navy-900">{inr(remaining)}</strong> more for free shipping</>
              ) : (
                <>You've unlocked <strong className="text-emerald-600">free shipping</strong>!</>
              )}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-navy-900/[0.07]">
              <div className="h-full rounded-full bg-gold-400 transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {loading && items.length === 0 ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="flex gap-3 rounded-2xl bg-white p-3">
                  <div className="skeleton h-20 w-20 rounded-xl" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="skeleton h-3 w-3/4 rounded-full" />
                    <div className="skeleton h-3 w-1/3 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="Your cart is waiting"
              description="Fill it with something soft, something clever, something joyful."
              actionLabel="Explore the shop"
              actionTo="/shop"
            />
          ) : (
            <ul className="space-y-3">
              {items.map(({ product, quantity, lineTotal }) => (
                <li key={product._id} className="flex gap-3 rounded-2xl border border-navy-900/[0.06] bg-white p-3">
                  <Link to={`/product/${product.slug}`} onClick={closeDrawer} className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sand">
                    <img src={resolveImage(product.images?.[0])} alt={product.name} className="h-full w-full object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link to={`/product/${product.slug}`} onClick={closeDrawer} className="line-clamp-2 text-[12.5px] font-bold leading-snug text-navy-900 hover:text-gold-700">
                      {product.name}
                    </Link>
                    <p className="mt-0.5 text-[11px] text-navy-400">{inr(product.finalPrice || product.price)} each</p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <QuantityStepper
                        size="sm"
                        value={quantity}
                        max={product.stock || 99}
                        onChange={(qty) => updateQuantity(product._id, qty).catch(() => {})}
                      />
                      <span className="text-xs font-extrabold text-navy-900">{inr(lineTotal || (product.finalPrice || product.price) * quantity)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(product._id)}
                    className="self-start rounded-full p-1.5 text-navy-300 transition hover:bg-rose-50 hover:text-rose-500"
                    aria-label={`Remove ${product.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-navy-900/10 bg-white px-5 py-4">
            <div className="space-y-1.5 text-[12px]">
              <div className="flex justify-between text-navy-500">
                <span>Subtotal</span>
                <span className="font-semibold text-navy-800">{inr(summary.subtotal)}</span>
              </div>
              {summary.discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Coupon savings</span>
                  <span className="font-semibold">−{inr(summary.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-navy-500">
                <span>Shipping</span>
                <span className="font-semibold text-navy-800">{summary.shippingFee === 0 ? "Free" : inr(summary.shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-navy-900/10 pt-2 text-sm font-extrabold text-navy-900">
                <span>Total</span>
                <span>{inr(summary.total)}</span>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => go("/cart")} className="btn-outline btn-sm py-3">
                View cart
              </button>
              <button
                type="button"
                onClick={() => go(user ? "/checkout" : "/login?redirect=/checkout")}
                className="btn-gold btn-sm py-3"
              >
                {user ? "Checkout" : "Sign in to buy"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[10px] font-medium text-navy-400">
              <Lock className="h-3 w-3" /> Secure checkout · Razorpay protected
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
