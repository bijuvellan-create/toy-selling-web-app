import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";
import api, { getErrorMessage, resolveImage } from "../lib/api";
import { formatDateTime, inr, orderStatusClasses } from "../lib/format";
import { loadRazorpayScript, openRazorpayCheckout } from "../lib/razorpay";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { PageLoader, EmptyState } from "../components/Loaders";
import ConfirmDialog from "../components/ConfirmDialog";
import StatusBadge from "../components/StatusBadge";

const TIMELINE = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered"];

export default function OrderConfirmation() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refresh } = useCart();
  const toast = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const success = searchParams.get("success") === "1";
  const paymentFailed = searchParams.get("payment") === "failed";

  const load = async () => {
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.order);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err, "We couldn't load this order."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const retryPayment = async () => {
    setPaying(true);
    try {
      const { data } = await api.post("/payments/razorpay/order", { orderId: order._id });
      await loadRazorpayScript();
      openRazorpayCheckout({
        keyId: data.keyId,
        razorpayOrderId: data.razorpayOrderId,
        amount: data.amount,
        description: `Order ${order.orderNumber}`,
        prefill: { name: user?.name, email: user?.email, contact: user?.phone },
        onSuccess: async (response) => {
          try {
            await api.post("/payments/razorpay/verify", {
              orderId: order._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await refresh();
            toast.success("Payment successful! Your order is confirmed.");
            navigate(`/order/${order._id}?success=1`, { replace: true });
            await load();
          } catch (err) {
            toast.error(getErrorMessage(err, "Payment verification failed. Please contact support."));
          } finally {
            setPaying(false);
          }
        },
        onDismiss: async (reason) => {
          setPaying(false);
          try {
            await api.post("/payments/razorpay/failed", { orderId: order._id, reason });
          } catch {
            /* non-blocking */
          }
          toast.info("Payment was not completed. You can try again any time.");
        },
      });
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not start the payment."));
      setPaying(false);
    }
  };

  const cancelOrder = async () => {
    setCancelling(true);
    try {
      const { data } = await api.put(`/orders/${order._id}/cancel`, { reason: "Cancelled by customer" });
      setOrder(data.order);
      toast.success("Your order has been cancelled.");
      setCancelOpen(false);
      await refresh();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not cancel this order."));
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <PageLoader label="Fetching your order..." />;

  if (error || !order) {
    return (
      <div className="container-x py-16">
        <EmptyState title="Order not found" description={error} actionLabel="Go to my account" actionTo="/account?tab=orders" />
      </div>
    );
  }

  const canPay = order.paymentMethod === "razorpay" && order.paymentStatus !== "paid" && order.orderStatus !== "Cancelled";
  const canCancel = !["Shipped", "Delivered", "Cancelled"].includes(order.orderStatus);
  const currentStep = TIMELINE.indexOf(order.orderStatus);
  const isCancelled = order.orderStatus === "Cancelled";

  return (
    <div className="bg-cream">
      <section className={`relative overflow-hidden ${success ? "bg-navy-950" : "bg-[#F6EFE3]"} ${success ? "text-cream" : "text-navy-900"}`}>
        {success && <div className="surface-grain absolute inset-0 opacity-20" />}
        {success && <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gold-400/15 blur-3xl" />}
        <div className="container-x relative py-10 sm:py-14">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full ${success ? "bg-gold-400 text-navy-950" : "bg-white text-gold-600 shadow-sm"}`}>
              {success ? <CheckCircle2 className="h-8 w-8" /> : <Package className="h-8 w-8" />}
            </span>
            <div>
              <p className={`eyebrow ${success ? "text-gold-300" : "text-gold-600"}`}>
                {success ? "Order confirmed" : "Your order"}
              </p>
              <h1 className={`mt-2 text-3xl font-light sm:text-4xl ${success ? "text-cream" : "text-navy-900"}`}>
                {success ? (
                  <>Thank you! Your toys are <em className="italic text-gold-400">on their way.</em></>
                ) : (
                  <>Order <em className="italic text-gold-500">{order.orderNumber}</em></>
                )}
              </h1>
              <p className={`mt-2 text-[12.5px] ${success ? "text-cream/60" : "text-navy-500"}`}>
                Placed {formatDateTime(order.createdAt)} · {order.items.length} {order.items.length === 1 ? "item" : "items"} · {inr(order.total)}
              </p>
              {success && (
                <p className={`mt-2 max-w-lg text-[12.5px] leading-relaxed ${success ? "text-cream/60" : "text-navy-500"}`}>
                  A confirmation has been sent to <strong className={success ? "text-cream/90" : "text-navy-800"}>{order.shippingAddress.email}</strong>. We'll let you know as soon as it ships.
                </p>
              )}
            </div>
            {success && (
              <div className="ml-auto hidden text-right lg:block">
                <p className="font-display text-5xl font-light italic text-gold-400">{order.orderNumber}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-cream/40">Order number</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-8 lg:py-12">
        <div className="container-x">
          {paymentFailed && order.paymentStatus !== "paid" && (
            <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <p className="text-[12.5px] font-bold text-amber-900">Payment was not completed</p>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-amber-800">
                    Your order is saved. You can retry the payment below, or switch to Cash on Delivery by contacting us.
                  </p>
                </div>
              </div>
              {canPay && (
                <button type="button" onClick={retryPayment} disabled={paying} className="btn-gold btn-sm shrink-0">
                  {paying ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CreditCard className="h-3.5 w-3.5" />}
                  {paying ? "Opening…" : "Retry payment"}
                </button>
              )}
            </div>
          )}

          <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_0.75fr] lg:gap-8">
            <div className="space-y-5">
              {/* STATUS */}
              <section className="rounded-3xl border border-navy-900/[0.08] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="eyebrow text-gold-600">Order status</p>
                    <h2 className="mt-1.5 text-xl text-navy-900">
                      {isCancelled ? "This order was cancelled" : `Currently ${order.orderStatus.toLowerCase()}`}
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={order.orderStatus} />
                    <StatusBadge status={order.paymentStatus} type="payment" />
                  </div>
                </div>

                {!isCancelled ? (
                  <div className="mt-6">
                    <div className="relative flex justify-between">
                      <div className="absolute left-0 right-0 top-4 h-0.5 bg-navy-900/[0.08]" />
                      <div
                        className="absolute left-0 top-4 h-0.5 bg-gold-400 transition-all duration-700"
                        style={{ width: `${Math.max(0, (currentStep / (TIMELINE.length - 1)) * 100)}%` }}
                      />
                      {TIMELINE.map((step, index) => {
                        const reached = index <= currentStep;
                        const Icon = index === 0 ? Clock : index === 1 ? Check : index === 2 ? Package : index === 3 ? Truck : CheckCircle2;
                        return (
                          <div key={step} className="relative z-10 flex w-1/5 flex-col items-center text-center">
                            <span className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${reached ? "border-gold-400 bg-gold-400 text-navy-950" : "border-navy-900/15 bg-white text-navy-300"}`}>
                              <Icon className="h-3.5 w-3.5" />
                            </span>
                            <span className={`mt-2 text-[9.5px] font-bold sm:text-[10.5px] ${reached ? "text-navy-900" : "text-navy-400"}`}>{step}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 rounded-2xl bg-rose-50 px-4 py-3 text-[12px] font-semibold text-rose-700">
                    {order.cancelReason || "This order was cancelled."} Any payment will be refunded to the original method.
                  </p>
                )}

                {order.statusHistory?.length > 0 && (
                  <div className="mt-6 border-t border-navy-900/[0.07] pt-4">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-navy-400">Activity</p>
                    <ul className="mt-3 space-y-2.5">
                      {[...order.statusHistory].reverse().map((entry, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-[11.5px]">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
                          <span className="flex-1 text-navy-600">
                            <strong className="font-bold text-navy-800">{entry.status}</strong> — {entry.note}
                          </span>
                          <span className="shrink-0 text-[10px] text-navy-400">{formatDateTime(entry.at)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>

              {/* ITEMS */}
              <section className="overflow-hidden rounded-3xl border border-navy-900/[0.08] bg-white">
                <div className="flex items-center justify-between border-b border-navy-900/[0.07] px-5 py-4">
                  <h2 className="text-lg text-navy-900">Your toys</h2>
                  <span className="text-[11px] text-navy-400">{order.items.reduce((s, i) => s + i.quantity, 0)} items</span>
                </div>
                <ul className="divide-y divide-navy-900/[0.06]">
                  {order.items.map((item) => (
                    <li key={item.product} className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
                      <img
                        src={resolveImage(item.image)}
                        alt={item.name}
                        className="h-16 w-16 shrink-0 rounded-xl bg-sand object-cover sm:h-20 sm:w-20"
                        onError={(e) => {
                          e.currentTarget.src = "/images/placeholder.svg";
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[12.5px] font-bold leading-snug text-navy-900 sm:text-[13.5px]">{item.name}</p>
                        <p className="mt-1 text-[11px] text-navy-400">{inr(item.price)} × {item.quantity}</p>
                      </div>
                      <span className="text-sm font-extrabold text-navy-900">{inr(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* SIDEBAR */}
            <aside className="space-y-4">
              <div className="rounded-3xl border border-navy-900/[0.08] bg-white p-5">
                <h2 className="text-lg text-navy-900">Payment summary</h2>
                <dl className="mt-3 space-y-2 text-[12.5px]">
                  <div className="flex justify-between">
                    <dt className="text-navy-500">Subtotal</dt>
                    <dd className="font-semibold text-navy-800">{inr(order.subtotal)}</dd>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <dt>Discount {order.couponCode ? `(${order.couponCode})` : ""}</dt>
                      <dd className="font-semibold">−{inr(order.discount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-navy-500">Shipping</dt>
                    <dd className="font-semibold text-navy-800">{order.shippingFee === 0 ? "Free" : inr(order.shippingFee)}</dd>
                  </div>
                  <div className="flex items-end justify-between border-t border-navy-900/10 pt-3">
                    <dt className="text-sm font-extrabold text-navy-900">Total</dt>
                    <dd className="text-xl font-extrabold text-navy-900">{inr(order.total)}</dd>
                  </div>
                </dl>
                <div className="mt-3 rounded-2xl bg-[#F8F2E7] px-3.5 py-3 text-[11px]">
                  <p className="font-bold text-navy-800">
                    {order.paymentMethod === "cod" ? "Cash on Delivery" : "Paid online via Razorpay"}
                  </p>
                  <p className="mt-0.5 text-navy-500">
                    Payment status: <span className="font-semibold capitalize text-navy-700">{order.paymentStatus}</span>
                  </p>
                </div>

                {canPay && (
                  <button type="button" onClick={retryPayment} disabled={paying} className="btn-navy mt-3 w-full py-3">
                    {paying ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
                    {paying ? "Opening payment…" : "Complete payment"}
                  </button>
                )}
              </div>

              <div className="rounded-3xl border border-navy-900/[0.08] bg-white p-5">
                <h2 className="flex items-center gap-2 text-lg text-navy-900"><MapPin className="h-4 w-4 text-gold-600" /> Delivery address</h2>
                <div className="mt-3 text-[12px] leading-relaxed text-navy-600">
                  <p className="font-bold text-navy-900">{order.shippingAddress.fullName}</p>
                  <p className="mt-1">
                    {order.shippingAddress.line1}
                    {order.shippingAddress.line2 ? <>, {order.shippingAddress.line2}</> : null}<br />
                    {order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-navy-500"><Phone className="h-3.5 w-3.5" /> {order.shippingAddress.phone}</p>
                  <p className="mt-0.5 text-navy-500">{order.shippingAddress.email}</p>
                </div>
                {order.notes && (
                  <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-[11px] italic leading-relaxed text-navy-500">
                    “{order.notes}”
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <Link to="/shop" className="btn-gold w-full py-3">
                  Continue shopping <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/account?tab=orders" className="btn-outline w-full py-3">
                  <ShoppingBag className="h-4 w-4" /> View all my orders
                </Link>
                {canCancel && (
                  <button type="button" onClick={() => setCancelOpen(true)} className="py-2 text-[11px] font-bold text-rose-600 hover:text-rose-700">
                    Cancel this order
                  </button>
                )}
              </div>

              <p className="text-center text-[10.5px] leading-relaxed text-navy-400">
                Need help with this order? Write to{" "}
                <a href="mailto:hello@playnest.in" className="font-semibold text-gold-700">hello@playnest.in</a> with your order number.
              </p>
            </aside>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={cancelOpen}
        title="Cancel this order?"
        message="Any reserved stock will be released and a paid amount will be marked for refund. This cannot be undone."
        confirmLabel="Yes, cancel order"
        tone="danger"
        loading={cancelling}
        onConfirm={cancelOrder}
        onClose={() => setCancelOpen(false)}
      />
    </div>
  );
}
