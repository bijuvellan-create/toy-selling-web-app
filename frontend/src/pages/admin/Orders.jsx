import { useEffect, useState } from "react";
import { Check, Eye, Loader2, Package, Search, Truck, X } from "lucide-react";
import api, { getErrorMessage, resolveImage } from "../../lib/api";
import { formatDateTime, inr } from "../../lib/format";
import { ORDER_STATUSES } from "../../lib/constants";
import { useToast } from "../../context/ToastContext";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import StatusBadge from "../../components/StatusBadge";
import Modal from "../../components/Modal";
import Pagination from "../../components/Pagination";

const PAYMENT_OPTIONS = [
  { value: "all", label: "All payments" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

export default function AdminOrders() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState(null);
  const [statusDraft, setStatusDraft] = useState("");
  const [note, setNote] = useState("");
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (status !== "all") params.set("status", status);
      if (paymentStatus !== "all") params.set("paymentStatus", paymentStatus);
      if (search) params.set("search", search);
      const { data } = await api.get(`/orders?${params.toString()}`);
      setOrders(data.orders || []);
      setMeta({ total: data.total || 0, pages: data.pages || 1 });
    } catch (err) {
      setError(getErrorMessage(err, "Could not load orders."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status, paymentStatus, search]);

  const openOrder = (order) => {
    setSelected(order);
    setStatusDraft(order.orderStatus);
    setNote("");
  };

  const updateStatus = async () => {
    if (!selected) return;
    setUpdating(true);
    try {
      const { data } = await api.put(`/orders/${selected._id}/status`, { status: statusDraft, note: note.trim() });
      toast.success(data.message);
      setSelected(data.order);
      setOrders((prev) => prev.map((o) => (o._id === data.order._id ? data.order : o)));
      setNote("");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update the order status."));
    } finally {
      setUpdating(false);
    }
  };

  const statusTabs = [{ key: "all", label: "All" }, ...ORDER_STATUSES.map((s) => ({ key: s, label: s }))];

  return (
    <div>
      <AdminPageHeader
        eyebrow="Fulfilment"
        title="Orders"
        description="Track every order from payment to doorstep and keep customers in the loop."
      />

      <div className="rounded-2xl border border-navy-900/[0.07] bg-white">
        <div className="border-b border-navy-900/[0.06] p-4">
          <div className="hide-scrollbar flex gap-1 overflow-x-auto rounded-full bg-cream p-1">
            {statusTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setStatus(tab.key);
                  setPage(1);
                }}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  status === tab.key ? "bg-navy-900 text-cream" : "text-navy-500 hover:text-navy-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearch(searchDraft.trim());
                setPage(1);
              }}
              className="flex flex-1 items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy-400" />
                <input value={searchDraft} onChange={(e) => setSearchDraft(e.target.value)} placeholder="Order number, name or email" className="admin-input py-2 pl-9 text-xs" />
              </div>
              <button type="submit" className="btn-navy btn-sm py-2">Search</button>
            </form>
            <select
              value={paymentStatus}
              onChange={(e) => {
                setPaymentStatus(e.target.value);
                setPage(1);
              }}
              className="admin-input w-full py-2 text-xs sm:w-44"
            >
              {PAYMENT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-rose-600">{error}</p>
            <button type="button" onClick={load} className="btn-navy btn-sm mt-3">Retry</button>
          </div>
        ) : loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}</div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center">
            <Package className="mx-auto h-8 w-8 text-navy-300" />
            <p className="mt-3 font-display text-xl text-navy-900">No orders here</p>
            <p className="mt-1 text-xs text-navy-500">Try a different status or search term.</p>
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th className="text-right">View</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td>
                        <p className="text-[12px] font-bold text-navy-900">{order.orderNumber}</p>
                        <p className="text-[10px] text-navy-400">{formatDateTime(order.createdAt)}</p>
                      </td>
                      <td>
                        <p className="text-[11.5px] font-semibold text-navy-800">{order.shippingAddress?.fullName}</p>
                        <p className="text-[10px] text-navy-400">{order.shippingAddress?.email}</p>
                      </td>
                      <td className="text-[11.5px]">{order.items?.reduce((s, i) => s + i.quantity, 0)}</td>
                      <td className="text-[12px] font-extrabold text-navy-900">{inr(order.total)}</td>
                      <td>
                        <p className="text-[10px] font-bold uppercase tracking-wide text-navy-500">{order.paymentMethod}</p>
                        <StatusBadge status={order.paymentStatus} type="payment" dot={false} className="mt-1" />
                      </td>
                      <td><StatusBadge status={order.orderStatus} /></td>
                      <td>
                        <div className="flex justify-end">
                          <button type="button" onClick={() => openOrder(order)} className="rounded-lg p-2 text-navy-400 transition hover:bg-navy-900/5 hover:text-navy-800" aria-label={`View ${order.orderNumber}`}>
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col items-center justify-between gap-3 border-t border-navy-900/[0.06] px-4 py-3 sm:flex-row">
              <p className="text-[10.5px] text-navy-400">Showing {orders.length} of {meta.total} orders</p>
              <Pagination page={page} pages={meta.pages} onChange={setPage} />
            </div>
          </>
        )}
      </div>

      <Modal
        open={Boolean(selected)}
        title={selected ? `Order ${selected.orderNumber}` : "Order"}
        subtitle={selected ? formatDateTime(selected.createdAt) : ""}
        onClose={() => setSelected(null)}
        size="lg"
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={selected.orderStatus} />
              <StatusBadge status={selected.paymentStatus} type="payment" />
              <span className="badge bg-navy-900/5 text-navy-600">{selected.paymentMethod === "cod" ? "Cash on Delivery" : "Razorpay"}</span>
              <span className="ml-auto text-lg font-extrabold text-navy-900">{inr(selected.total)}</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-cream p-4">
                <p className="admin-label">Customer</p>
                <p className="text-[12px] font-bold text-navy-900">{selected.shippingAddress?.fullName}</p>
                <p className="mt-0.5 text-[11px] text-navy-500">{selected.shippingAddress?.email}</p>
                <p className="text-[11px] text-navy-500">{selected.shippingAddress?.phone}</p>
                <div className="mt-3 border-t border-navy-900/10 pt-2 text-[11px] leading-relaxed text-navy-600">
                  {selected.shippingAddress?.line1}{selected.shippingAddress?.line2 ? `, ${selected.shippingAddress.line2}` : ""}<br />
                  {selected.shippingAddress?.city}, {selected.shippingAddress?.state} — {selected.shippingAddress?.pincode}
                </div>
              </div>
              <div className="rounded-2xl bg-cream p-4">
                <p className="admin-label">Payment summary</p>
                <dl className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between"><dt className="text-navy-500">Subtotal</dt><dd className="font-semibold">{inr(selected.subtotal)}</dd></div>
                  {selected.discount > 0 && <div className="flex justify-between text-emerald-600"><dt>Discount</dt><dd>−{inr(selected.discount)}</dd></div>}
                  <div className="flex justify-between"><dt className="text-navy-500">Shipping</dt><dd className="font-semibold">{selected.shippingFee === 0 ? "Free" : inr(selected.shippingFee)}</dd></div>
                  <div className="flex justify-between border-t border-navy-900/10 pt-1.5 text-[12px] font-extrabold text-navy-900"><dt>Total</dt><dd>{inr(selected.total)}</dd></div>
                </dl>
                {selected.razorpayPaymentId && <p className="mt-2 truncate text-[9.5px] text-navy-400">Payment ID: {selected.razorpayPaymentId}</p>}
                {selected.couponCode && <p className="mt-1 text-[10px] font-bold text-gold-700">Coupon: {selected.couponCode}</p>}
              </div>
            </div>

            <div>
              <p className="admin-label">Items</p>
              <div className="divide-y divide-navy-900/[0.06] rounded-2xl border border-navy-900/[0.07]">
                {selected.items?.map((item) => (
                  <div key={item.product} className="flex items-center gap-3 p-3">
                    <img src={resolveImage(item.image)} alt="" className="h-11 w-11 rounded-lg bg-sand object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-[11.5px] font-semibold text-navy-800">{item.name}</p>
                      <p className="text-[10px] text-navy-400">{inr(item.price)} × {item.quantity}</p>
                    </div>
                    <span className="text-[11.5px] font-bold text-navy-900">{inr(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>

            {selected.notes && (
              <div className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-[11px] italic text-amber-800">“{selected.notes}”</div>
            )}

            <div>
              <p className="admin-label">Status history</p>
              <ul className="space-y-2">
                {[...(selected.statusHistory || [])].reverse().map((entry, i) => (
                  <li key={i} className="flex items-start gap-2 text-[11px]">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
                    <span className="flex-1 text-navy-600"><strong className="text-navy-800">{entry.status}</strong> — {entry.note}</span>
                    <span className="shrink-0 text-[9.5px] text-navy-400">{formatDateTime(entry.at)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-navy-900/[0.08] bg-[#F8F2E7] p-4">
              <p className="flex items-center gap-1.5 text-[11.5px] font-bold text-navy-800"><Truck className="h-4 w-4 text-gold-600" /> Update order status</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <select value={statusDraft} onChange={(e) => setStatusDraft(e.target.value)} className="admin-input text-xs sm:w-40" disabled={selected.orderStatus === "Cancelled"}>
                  {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional note for the customer timeline" className="admin-input flex-1 text-xs" maxLength={200} />
                <button
                  type="button"
                  onClick={updateStatus}
                  disabled={updating || selected.orderStatus === "Cancelled" || statusDraft === selected.orderStatus}
                  className="btn-gold btn-sm shrink-0 py-2"
                >
                  {updating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                  Update
                </button>
              </div>
              {selected.orderStatus === "Cancelled" && <p className="mt-2 flex items-center gap-1 text-[10px] text-rose-600"><X className="h-3 w-3" /> Cancelled orders can no longer be changed.</p>}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
