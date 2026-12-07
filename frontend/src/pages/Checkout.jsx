import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Banknote,
  Check,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import api, { getErrorMessage, resolveImage } from "../lib/api";
import { inr } from "../lib/format";
import { loadRazorpayScript, openRazorpayCheckout } from "../lib/razorpay";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { EmptyState } from "../components/Loaders";

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jammu & Kashmir", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

const EMPTY_FORM = {
  fullName: "",
  email: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "Karnataka",
  pincode: "",
  notes: "",
};

export default function Checkout() {
  const { user, updateUser } = useAuth();
  const { items, summary, refresh, clearCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [config, setConfig] = useState({ razorpayEnabled: false, loading: true });
  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedAddress, setSelectedAddress] = useState("new");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [saveAddress, setSaveAddress] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [paymentStage, setPaymentStage] = useState("");
  const [error, setError] = useState("");

  const addresses = user?.addresses || [];
  const defaultAddress = useMemo(() => addresses.find((a) => a.isDefault) || addresses[0], [addresses]);

  useEffect(() => {
    api
      .get("/payments/config")
      .then(({ data }) =>
        setConfig({ razorpayEnabled: Boolean(data.razorpayEnabled), loading: false })
      )
      .catch(() => setConfig({ razorpayEnabled: false, loading: false }));
  }, []);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || "",
        email: prev.email || user.email || "",
        phone: prev.phone || user.phone || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    if (defaultAddress) {
      setSelectedAddress(defaultAddress._id);
      setForm((prev) => ({
        ...prev,
        fullName: user?.name || prev.fullName,
        email: user?.email || prev.email,
        phone: defaultAddress.phone || user?.phone || prev.phone,
        line1: defaultAddress.line1 || "",
        line2: defaultAddress.line2 || "",
        city: defaultAddress.city || "",
        state: defaultAddress.state || "",
        pincode: defaultAddress.pincode || "",
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultAddress?._id]);

  const pickAddress = (id) => {
    setSelectedAddress(id);
    if (id === "new") {
      setForm((prev) => ({
        ...EMPTY_FORM,
        fullName: user?.name || "",
        email: user?.email || "",
        phone: user?.phone || "",
        notes: prev.notes,
      }));
      return;
    }
    const address = addresses.find((a) => a._id === id);
    if (!address) return;
    setForm((prev) => ({
      ...prev,
      fullName: user?.name || prev.fullName,
      email: user?.email || prev.email,
      phone: address.phone || user?.phone || prev.phone,
      line1: address.line1 || "",
      line2: address.line2 || "",
      city: address.city || "",
      state: address.state || "",
      pincode: address.pincode || "",
    }));
  };

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const validate = () => {
    const required = ["fullName", "email", "phone", "line1", "city", "state", "pincode"];
    for (const key of required) {
      if (!String(form[key] || "").trim()) {
        setError("Please complete all delivery details.");
        document.querySelector(`[name="${key}"]`)?.focus();
        return false;
      }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return false;
    }
    if (!/^[0-9+\-\s()]{7,15}$/.test(form.phone)) {
      setError("Please enter a valid mobile number.");
      return false;
    }
    if (!/^[0-9]{5,6}$/.test(form.pincode)) {
      setError("Please enter a valid 6-digit PIN code.");
      return false;
    }
    return true;
  };

  const openPayment = async (order, razorpayInfo) => {
    await loadRazorpayScript();
    setPaymentStage("Opening secure payment window…");
    openRazorpayCheckout({
      keyId: razorpayInfo.keyId,
      razorpayOrderId: razorpayInfo.orderId,
      amount: razorpayInfo.amount,
      description: `Order ${order.orderNumber}`,
      prefill: { name: form.fullName, email: form.email, contact: form.phone },
      onSuccess: async (response) => {
        try {
          setPaymentStage("Verifying your payment…");
          await api.post("/payments/razorpay/verify", {
            orderId: order._id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          await refresh();
          toast.success("Payment successful! Your order is confirmed.");
          navigate(`/order/${order._id}?success=1`, { replace: true });
        } catch (err) {
          toast.error(getErrorMessage(err, "We couldn't verify the payment. Please contact support."));
          navigate(`/order/${order._id}?payment=failed`, { replace: true });
        } finally {
          setPlacing(false);
          setPaymentStage("");
        }
      },
      onDismiss: async (reason) => {
        try {
          await api.post("/payments/razorpay/failed", { orderId: order._id, reason: reason || "Checkout closed before payment" });
        } catch {
          /* non-blocking */
        }
        setPlacing(false);
        setPaymentStage("");
        toast.info("Payment was not completed. You can retry from your orders page.");
        navigate(`/order/${order._id}?payment=failed`, { replace: true });
      },
    });
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setError("");
    if (items.length === 0) return;
    if (!validate()) return;
    if (paymentMethod === "razorpay" && !config.razorpayEnabled) {
      setError("Online payments are not configured yet. Please choose Cash on Delivery.");
      return;
    }

    setPlacing(true);
    setPaymentStage(paymentMethod === "razorpay" ? "Creating your order…" : "Placing your order…");
    try {
      const payload = {
        shippingAddress: {
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          line1: form.line1.trim(),
          line2: form.line2.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
        },
        paymentMethod,
        notes: form.notes.trim(),
        couponCode: summary.coupon?.code || undefined,
        items: items.map((i) => ({ productId: i.product._id, quantity: i.quantity })),
      };

      const { data } = await api.post("/orders", payload);

      if (saveAddress && selectedAddress === "new") {
        try {
          const res = await api.post("/auth/addresses", {
            label: "Home",
            line1: form.line1,
            line2: form.line2,
            city: form.city,
            state: form.state,
            pincode: form.pincode,
            phone: form.phone,
            isDefault: addresses.length === 0,
          });
          updateUser({ addresses: res.data.addresses });
        } catch {
          /* Saving the address is optional. */
        }
      }

      if (paymentMethod === "cod") {
        await refresh();
        toast.success(data.message);
        navigate(`/order/${data.order._id}?success=1`, { replace: true });
        return;
      }

      await openPayment(data.order, data.razorpay);
    } catch (err) {
      setError(getErrorMessage(err, "We couldn't place your order. Please try again."));
      setPlacing(false);
      setPaymentStage("");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (items.length === 0 && !placing) {
    return (
      <div className="container-x py-16">
        <EmptyState
          title="Nothing to check out yet"
          description="Your cart is empty. Pop a toy or two in and we'll get things moving."
          actionLabel="Browse the shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="bg-cream">
      <div className="border-b border-navy-900/[0.07] bg-[#F6EFE3]">
        <div className="container-x py-7">
          <Link to="/cart" className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-navy-500 hover:text-navy-800">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to cart
          </Link>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-gold-600">Almost there</p>
              <h1 className="mt-2 text-3xl font-light text-navy-900 sm:text-4xl">
                Secure <em className="italic text-gold-500">checkout.</em>
              </h1>
            </div>
            <div className="flex items-center gap-3 text-[10.5px] font-bold uppercase tracking-wider text-navy-400">
              <span className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5 text-emerald-600" /> SSL secured</span>
              <span className="text-navy-200">|</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Razorpay</span>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={placeOrder} className="container-x py-8 lg:py-12">
        {error && (
          <div role="alert" className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] font-semibold text-rose-700">
            {error}
          </div>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_0.75fr] lg:gap-8">
          <div className="space-y-5">
            {/* DELIVERY */}
            <section className="rounded-3xl border border-navy-900/[0.08] bg-white p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-cream">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-xl text-navy-900">Delivery details</h2>
                  <p className="text-[11px] text-navy-400">Where should the joy land?</p>
                </div>
              </div>

              {addresses.length > 0 && (
                <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {addresses.map((address) => (
                    <button
                      type="button"
                      key={address._id}
                      onClick={() => pickAddress(address._id)}
                      className={`relative rounded-2xl border p-3.5 text-left transition ${
                        selectedAddress === address._id
                          ? "border-gold-400 bg-gold-50/60 ring-2 ring-gold-400/25"
                          : "border-navy-900/10 hover:border-navy-900/25"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="badge bg-navy-900/5 text-navy-600">{address.label || "Address"}</span>
                        {selectedAddress === address._id && <Check className="h-4 w-4 text-gold-600" />}
                      </div>
                      <p className="mt-2 text-[12px] font-bold leading-snug text-navy-900">{user?.name}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-navy-500">
                        {address.line1}{address.line2 ? `, ${address.line2}` : ""}<br />
                        {address.city}, {address.state} — {address.pincode}
                      </p>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => pickAddress("new")}
                    className={`rounded-2xl border border-dashed p-3.5 text-left transition ${
                      selectedAddress === "new" ? "border-gold-400 bg-gold-50/60" : "border-navy-900/20 hover:border-navy-900/40"
                    }`}
                  >
                    <p className="text-[12px] font-bold text-navy-900">+ Deliver somewhere new</p>
                    <p className="mt-1 text-[11px] text-navy-500">Add a different address for this order.</p>
                  </button>
                </div>
              )}

              <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="fullName">Full name</label>
                  <input id="fullName" name="fullName" value={form.fullName} onChange={set("fullName")} className="input" placeholder="Aarav Sharma" autoComplete="name" required />
                </div>
                <div>
                  <label className="label" htmlFor="email">Email address</label>
                  <input id="email" name="email" type="email" value={form.email} onChange={set("email")} className="input" placeholder="you@example.com" autoComplete="email" required />
                </div>
                <div>
                  <label className="label" htmlFor="phone">Mobile number</label>
                  <input id="phone" name="phone" value={form.phone} onChange={set("phone")} className="input" placeholder="98765 43210" autoComplete="tel" required />
                </div>
                <div>
                  <label className="label" htmlFor="pincode">PIN code</label>
                  <input id="pincode" name="pincode" value={form.pincode} onChange={set("pincode")} className="input" placeholder="560034" inputMode="numeric" maxLength={6} autoComplete="postal-code" required />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="line1">Address line 1</label>
                  <input id="line1" name="line1" value={form.line1} onChange={set("line1")} className="input" placeholder="House / flat, street, area" autoComplete="address-line1" required />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="line2">Address line 2 <span className="normal-case tracking-normal text-navy-300">(optional)</span></label>
                  <input id="line2" name="line2" value={form.line2} onChange={set("line2")} className="input" placeholder="Landmark, apartment, floor" autoComplete="address-line2" />
                </div>
                <div>
                  <label className="label" htmlFor="city">City</label>
                  <input id="city" name="city" value={form.city} onChange={set("city")} className="input" placeholder="Bengaluru" autoComplete="address-level2" required />
                </div>
                <div>
                  <label className="label" htmlFor="state">State</label>
                  <select id="state" name="state" value={form.state} onChange={set("state")} className="input" required>
                    <option value="">Choose a state</option>
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedAddress === "new" && (
                <label className="mt-4 flex cursor-pointer items-center gap-2 text-[11.5px] font-semibold text-navy-600">
                  <input
                    type="checkbox"
                    checked={saveAddress}
                    onChange={(e) => setSaveAddress(e.target.checked)}
                    className="h-4 w-4 rounded border-navy-900/20 text-gold-500 focus:ring-gold-400"
                  />
                  Save this address to my account for next time
                </label>
              )}
            </section>

            {/* PAYMENT */}
            <section className="rounded-3xl border border-navy-900/[0.08] bg-white p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-cream">
                  <CreditCard className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-xl text-navy-900">Payment method</h2>
                  <p className="text-[11px] text-navy-400">Choose how you'd like to pay</p>
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => config.razorpayEnabled && setPaymentMethod("razorpay")}
                  disabled={!config.razorpayEnabled || config.loading}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition ${
                    paymentMethod === "razorpay"
                      ? "border-gold-400 bg-gold-50/60 ring-2 ring-gold-400/20"
                      : "border-navy-900/10 hover:border-navy-900/25"
                  } ${!config.razorpayEnabled ? "cursor-not-allowed opacity-60" : ""}`}
                >
                  <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${paymentMethod === "razorpay" ? "border-gold-500" : "border-navy-300"}`}>
                    {paymentMethod === "razorpay" && <span className="h-2 w-2 rounded-full bg-gold-500" />}
                  </span>
                  <span className="flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-bold text-navy-900">Pay online</span>
                      <span className="badge bg-sky/60 text-navy-600">UPI · Cards · Netbanking</span>
                      {config.razorpayEnabled && <span className="badge bg-emerald-50 text-emerald-700">Test mode</span>}
                    </span>
                    <span className="mt-1 block text-[11.5px] leading-relaxed text-navy-500">
                      {config.razorpayEnabled
                        ? "Secure payment via Razorpay with automatic confirmation."
                        : "Add Razorpay test keys on the server to enable online payments."}
                    </span>
                  </span>
                  <CreditCard className="h-5 w-5 shrink-0 text-navy-300" />
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition ${
                    paymentMethod === "cod"
                      ? "border-gold-400 bg-gold-50/60 ring-2 ring-gold-400/20"
                      : "border-navy-900/10 hover:border-navy-900/25"
                  }`}
                >
                  <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${paymentMethod === "cod" ? "border-gold-500" : "border-navy-300"}`}>
                    {paymentMethod === "cod" && <span className="h-2 w-2 rounded-full bg-gold-500" />}
                  </span>
                  <span className="flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-bold text-navy-900">Cash on Delivery</span>
                      <span className="badge bg-amber-50 text-amber-700">No prepayment</span>
                    </span>
                    <span className="mt-1 block text-[11.5px] leading-relaxed text-navy-500">
                      Pay in cash when your toys arrive. Please keep exact change ready.
                    </span>
                  </span>
                  <Banknote className="h-5 w-5 shrink-0 text-navy-300" />
                </button>
              </div>

              <label className="mt-4 block">
                <span className="label">Order notes <span className="normal-case tracking-normal text-navy-300">(optional)</span></span>
                <textarea
                  value={form.notes}
                  onChange={set("notes")}
                  rows={2}
                  maxLength={500}
                  placeholder="Gift wrap, delivery instructions, a special message..."
                  className="input resize-none"
                />
              </label>
            </section>
          </div>

          {/* SUMMARY */}
          <aside className="lg:sticky lg:top-28">
            <div className="rounded-3xl border border-navy-900/[0.08] bg-white p-5 sm:p-6">
              <h2 className="text-xl text-navy-900">Your order</h2>
              <p className="mt-0.5 text-[11px] text-navy-400">{items.length} {items.length === 1 ? "toy" : "toys"} in this order</p>

              <ul className="mt-4 max-h-[280px] space-y-3 overflow-y-auto pr-1">
                {items.map(({ product, quantity, lineTotal }) => (
                  <li key={product._id} className="flex gap-3">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                      <img src={resolveImage(product.images?.[0])} alt={product.name} className="h-full w-full object-cover" />
                      <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-navy-900 px-1 text-[9px] font-bold text-cream">
                        {quantity}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[11.5px] font-bold leading-snug text-navy-900">{product.name}</p>
                      <p className="mt-0.5 text-[10.5px] text-navy-400">{inr(product.finalPrice || product.price)} each</p>
                    </div>
                    <span className="text-[11.5px] font-extrabold text-navy-900">
                      {inr(lineTotal ?? (product.finalPrice || product.price) * quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-2 border-t border-navy-900/[0.07] pt-4 text-[12.5px]">
                <div className="flex justify-between">
                  <dt className="text-navy-500">Subtotal</dt>
                  <dd className="font-semibold text-navy-800">{inr(summary.subtotal)}</dd>
                </div>
                {summary.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <dt>Coupon {summary.coupon ? `(${summary.coupon.code})` : ""}</dt>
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
                  <dt className="text-sm font-extrabold text-navy-900">To pay</dt>
                  <dd className="text-2xl font-extrabold tracking-tight text-navy-900">{inr(summary.total)}</dd>
                </div>
              </dl>

              <button type="submit" disabled={placing} className="btn-gold mt-4 w-full py-3.5">
                {placing ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {paymentStage || "Please wait…"}
                  </span>
                ) : paymentMethod === "cod" ? (
                  <>Place order · {inr(summary.total)} <ArrowRight className="h-4 w-4" /></>
                ) : (
                  <>Pay securely · {inr(summary.total)} <Lock className="h-3.5 w-3.5" /></>
                )}
              </button>

              <div className="mt-3 space-y-1.5 text-[10px] text-navy-400">
                <p className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Payments verified server-side — never faked.</p>
                <p className="flex items-center gap-1.5"><Truck className="h-3.5 w-3.5 text-gold-600" /> Dispatch within 1–2 business days.</p>
                <p className="flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5 text-gold-600" /> Every order is packed with a little extra care.</p>
              </div>
            </div>

            <div className="mt-3 rounded-2xl border border-navy-900/[0.07] bg-[#F8F2E7] p-4 text-[11px] leading-relaxed text-navy-500">
              <p className="flex items-center gap-2 font-bold text-navy-800"><BadgeCheck className="h-4 w-4 text-gold-600" /> Our packaging promise</p>
              <p className="mt-1.5">Plastic-light, recyclable packaging. Gift notes are handwritten by our team.</p>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
}
