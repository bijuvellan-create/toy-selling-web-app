import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Lock,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { resolveImage, getErrorMessage } from "../lib/api";
import { inr } from "../lib/format";
import { useToast } from "../context/ToastContext";
import QuantityStepper from "../components/QuantityStepper";
import { EmptyState } from "../components/Loaders";
import ProductCard from "../components/ProductCard";
import api from "../lib/api";

export default function Cart() {
  const { items, summary, updateQuantity, removeItem, applyCoupon, removeCoupon, loading } = useCart();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [applying, setApplying] = useState(false);
  const [couponBusy, setCouponBusy] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    api
      .get("/products?sort=popular&limit=4")
      .then(({ data }) => setSuggestions(data.products || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (summary.coupon?.code) setCode(summary.coupon.code);
  }, [summary.coupon?.code]);

  const apply = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setApplying(true);
    try {
      await applyCoupon(code);
      setCode("");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not apply that coupon"));
    } finally {
      setApplying(false);
    }
  };

  const removeCode = async () => {
    setCouponBusy(true);
    try {
      await removeCoupon();
      setCode("");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCouponBusy(false);
    }
  };

  const goCheckout = () => {
    if (!user) {
      navigate("/login?redirect=/checkout");
      return;
    }
    navigate("/checkout");
  };

  const remaining = Math.max(0, (summary.freeShippingThreshold || 999) - (summary.subtotal - summary.discount));
  const progress = Math.min(100, ((summary.subtotal - summary.discount) / (summary.freeShippingThreshold || 999)) * 100);

  return (
    <div className="bg-cream">
      <div className="border-b border-navy-900/[0.07] bg-[#F6EFE3]">
        <div className="container-x py-8 sm:py-10">
          <p className="eyebrow text-gold-600">Your basket</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
            <h1 className="text-3xl font-light text-navy-900 sm:text-4xl">
              Shopping <em className="italic text-gold-500">cart.</em>
            </h1>
            <p className="text-[12px] font-semibold text-navy-500">
              {items.length} {items.length === 1 ? "toy" : "toys"} · {inr(summary.subtotal)} subtotal
            </p>
          </div>
        </div>
      </div>

      <section className="py-10 lg:py-14">
        <div className="container-x">
          {loading && items.length === 0 ? (
            <div className="grid gap-4 lg:grid-cols-[1.5fr_0.8fr]">
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-4 rounded-3xl bg-white p-4">
                    <div className="skeleton h-28 w-28 rounded-2xl" />
                    <div className="flex-1 space-y-3 py-2">
                      <div className="skeleton h-4 w-3/4 rounded-full" />
                      <div className="skeleton h-3 w-1/3 rounded-full" />
                      <div className="skeleton h-8 w-32 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="skeleton h-80 rounded-3xl" />
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="Your cart is waiting"
              description="Fill it with something soft, something clever, something joyful. We'll keep it safe while you browse."
              actionLabel="Explore the shop"
              actionTo="/shop"
            />
          ) : (
            <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_0.85fr] lg:gap-8">
              <div>
                <div className="overflow-hidden rounded-3xl border border-navy-900/[0.07] bg-white">
                  {items.map(({ product, quantity, lineTotal }, index) => (
                    <div
                      key={product._id}
                      className={`flex gap-3 p-4 sm:gap-5 sm:p-5 ${index > 0 ? "border-t border-navy-900/[0.06]" : ""}`}
                    >
                      <Link
                        to={`/product/${product.slug}`}
                        className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-sand sm:h-28 sm:w-28"
                      >
                        <img
                          src={resolveImage(product.images?.[0])}
                          alt={product.name}
                          className="h-full w-full object-cover transition hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.src = "/images/placeholder.svg";
                          }}
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            {product.category?.name && (
                              <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-navy-400">
                                {product.category.name}
                              </p>
                            )}
                            <Link
                              to={`/product/${product.slug}`}
                              className="mt-0.5 line-clamp-2 text-[13.5px] font-bold leading-snug text-navy-900 hover:text-gold-700 sm:text-[15px]"
                            >
                              {product.name}
                            </Link>
                            <p className="mt-1 text-[11.5px] text-navy-400">{inr(product.finalPrice || product.price)} each</p>
                            {product.stock <= 5 && (
                              <p className="mt-1 text-[10.5px] font-bold text-amber-600">Only {product.stock} left</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(product._id)}
                            className="rounded-full p-2 text-navy-300 transition hover:bg-rose-50 hover:text-rose-500"
                            aria-label={`Remove ${product.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                          <QuantityStepper
                            value={quantity}
                            max={product.stock || 99}
                            onChange={(qty) =>
                              updateQuantity(product._id, qty).catch((err) =>
                                toast.error(getErrorMessage(err, "Could not update quantity"))
                              )
                            }
                          />
                          <span className="text-[15px] font-extrabold text-navy-900">
                            {inr(lineTotal ?? (product.finalPrice || product.price) * quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy-900/[0.07] bg-white px-4 py-3 text-[11px] font-semibold text-navy-500">
                  <span className="flex items-center gap-2"><Lock className="h-3.5 w-3.5 text-gold-600" /> Secure checkout</span>
                  <span className="flex items-center gap-2"><Truck className="h-3.5 w-3.5 text-gold-600" /> Dispatched within 1–2 days</span>
                  <span className="flex items-center gap-2"><RotateCcw className="h-3.5 w-3.5 text-gold-600" /> 7-day returns</span>
                </div>

                <div className="mt-4">
                  <Link to="/shop" className="link-arrow text-xs">
                    ← Continue shopping
                  </Link>
                </div>
              </div>

              <aside className="lg:sticky lg:top-28">
                <div className="rounded-3xl border border-navy-900/[0.08] bg-white p-5 sm:p-6">
                  <h2 className="text-xl text-navy-900">Order summary</h2>

                  <div className="mt-4 rounded-2xl bg-[#F8F2E7] p-3.5">
                    <p className="text-[11px] font-semibold text-navy-600">
                      {remaining > 0 ? (
                        <>Add <strong className="text-navy-900">{inr(remaining)}</strong> more for free shipping</>
                      ) : (
                        <>You've unlocked <strong className="text-emerald-600">free shipping</strong>!</>
                      )}
                    </p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                      <div className="h-full rounded-full bg-gold-400 transition-all duration-500" style={{ width: `${progress}%` }} />
                    </div>
                  </div>

                  <div className="mt-4">
                    {summary.coupon ? (
                      <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-3">
                        <div className="flex items-center gap-2">
                          <Tag className="h-4 w-4 text-emerald-600" />
                          <div>
                            <p className="text-[12px] font-bold uppercase tracking-wide text-emerald-800">{summary.coupon.code}</p>
                            <p className="text-[10px] text-emerald-700">{summary.coupon.description || "Coupon applied"}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={removeCode}
                          disabled={couponBusy}
                          className="rounded-full p-1 text-emerald-600 hover:bg-emerald-100"
                          aria-label="Remove coupon"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={apply} className="flex gap-2">
                        <div className="relative flex-1">
                          <Tag className="absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy-400" />
                          <input
                            value={code}
                            onChange={(e) => setCode(e.target.value.toUpperCase())}
                            placeholder="Coupon code"
                            aria-label="Coupon code"
                            className="input py-2.5 pl-9 text-xs uppercase tracking-wide"
                          />
                        </div>
                        <button type="submit" disabled={applying || !code.trim()} className="btn-navy btn-sm shrink-0">
                          {applying ? "…" : "Apply"}
                        </button>
                      </form>
                    )}
                    {!summary.coupon && (
                      <p className="mt-2 text-[10.5px] text-navy-400">Try WELCOME10 for 10% off your first order.</p>
                    )}
                  </div>

                  <dl className="mt-4 space-y-2 border-t border-navy-900/[0.07] pt-4 text-[12.5px]">
                    <div className="flex justify-between">
                      <dt className="text-navy-500">Subtotal</dt>
                      <dd className="font-semibold text-navy-800">{inr(summary.subtotal)}</dd>
                    </div>
                    {summary.discount > 0 && (
                      <div className="flex justify-between text-emerald-600">
                        <dt>Coupon savings</dt>
                        <dd className="font-semibold">−{inr(summary.discount)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-navy-500">Shipping</dt>
                      <dd className="font-semibold text-navy-800">
                        {summary.shippingFee === 0 ? <span className="text-emerald-600">Free</span> : inr(summary.shippingFee)}
                      </dd>
                    </div>
                    <div className="flex items-end justify-between border-t border-navy-900/10 pt-3">
                      <dt className="text-sm font-extrabold text-navy-900">Total</dt>
                      <dd className="text-2xl font-extrabold tracking-tight text-navy-900">{inr(summary.total)}</dd>
                    </div>
                  </dl>
                  <p className="mt-1 text-right text-[10px] text-navy-400">Inclusive of all taxes</p>

                  <button type="button" onClick={goCheckout} className="btn-gold mt-4 w-full py-3.5">
                    {user ? "Proceed to checkout" : "Sign in to checkout"}
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <div className="mt-3 flex items-center justify-center gap-2 text-[10px] font-medium text-navy-400">
                    <ShieldCheck className="h-3.5 w-3.5" /> Razorpay secured · UPI, cards & COD
                  </div>
                </div>

                <div className="mt-3 rounded-2xl border border-navy-900/[0.07] bg-[#F8F2E7] p-4">
                  <p className="text-[11px] font-bold text-navy-800">Need a hand?</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-navy-500">
                    Questions about an order or a gift? Write to us at{" "}
                    <a href="mailto:hello@playnest.in" className="font-semibold text-gold-700 hover:text-gold-600">hello@playnest.in</a>.
                  </p>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>

      {suggestions.length > 0 && items.length > 0 && (
        <section className="pb-16 md:pb-20">
          <div className="container-x">
            <div className="mb-6 flex items-end justify-between gap-3">
              <div>
                <p className="eyebrow text-gold-600">While you're here</p>
                <h2 className="mt-2 text-2xl text-navy-900 sm:text-3xl">A few more lovely things</h2>
              </div>
              <Link to="/shop" className="link-arrow text-xs">View all →</Link>
            </div>
            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
              {suggestions.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
