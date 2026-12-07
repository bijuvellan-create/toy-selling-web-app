import { useEffect, useState } from "react";
import { Eye, Mail, MapPin, Phone, Search, ShieldCheck, UserCheck, UserX, Users } from "lucide-react";
import api, { getErrorMessage } from "../../lib/api";
import { formatDate, formatDateTime, inr, initials } from "../../lib/format";
import { useToast } from "../../context/ToastContext";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import StatusBadge from "../../components/StatusBadge";
import Modal from "../../components/Modal";
import Pagination from "../../components/Pagination";

export default function AdminCustomers() {
  const toast = useToast();
  const [customers, setCustomers] = useState([]);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [togglingId, setTogglingId] = useState(null);

  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (search) params.set("search", search);
      if (status !== "all") params.set("status", status);
      const { data } = await api.get(`/admin/customers?${params.toString()}`);
      setCustomers(data.customers || []);
      setMeta({ total: data.total || 0, pages: data.pages || 1 });
    } catch (err) {
      setError(getErrorMessage(err, "Could not load customers."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status, search]);

  const openDetail = async (customer) => {
    setDetailLoading(true);
    setDetail({ customer, orders: [], stats: null });
    try {
      const { data } = await api.get(`/admin/customers/${customer._id}`);
      setDetail(data);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not load this customer."));
    } finally {
      setDetailLoading(false);
    }
  };

  const toggleStatus = async (customer) => {
    setTogglingId(customer._id);
    try {
      const { data } = await api.put(`/admin/customers/${customer._id}/status`, { isActive: !customer.isActive });
      toast.success(data.message);
      setCustomers((prev) => prev.map((c) => (c._id === customer._id ? { ...c, isActive: data.customer.isActive } : c)));
      if (detail?.customer?._id === customer._id) {
        setDetail((prev) => ({ ...prev, customer: data.customer }));
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update this customer."));
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="People of the nest"
        title="Customers"
        description="See who's shopping with you, what they've ordered and manage account access."
      />

      <div className="rounded-2xl border border-navy-900/[0.07] bg-white">
        <div className="flex flex-col gap-3 border-b border-navy-900/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-1 rounded-full bg-cream p-1">
            {[{ key: "all", label: "All" }, { key: "active", label: "Active" }, { key: "inactive", label: "Deactivated" }].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setStatus(tab.key);
                  setPage(1);
                }}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${status === tab.key ? "bg-navy-900 text-cream" : "text-navy-500 hover:text-navy-900"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearch(searchDraft.trim());
              setPage(1);
            }}
            className="flex w-full items-center gap-2 sm:w-auto"
          >
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy-400" />
              <input value={searchDraft} onChange={(e) => setSearchDraft(e.target.value)} placeholder="Name, email, phone or city" className="admin-input py-2 pl-9 text-xs" />
            </div>
            <button type="submit" className="btn-navy btn-sm py-2">Search</button>
          </form>
        </div>

        {error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-rose-600">{error}</p>
            <button type="button" onClick={load} className="btn-navy btn-sm mt-3">Retry</button>
          </div>
        ) : loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}</div>
        ) : customers.length === 0 ? (
          <div className="p-10 text-center">
            <Users className="mx-auto h-8 w-8 text-navy-300" />
            <p className="mt-3 font-display text-xl text-navy-900">No customers found</p>
            <p className="mt-1 text-xs text-navy-500">Try a different search or filter.</p>
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Contact</th>
                    <th>Orders</th>
                    <th>Total spent</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer._id}>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sand text-[10px] font-extrabold text-navy-700">
                            {initials(customer.name)}
                          </span>
                          <div>
                            <p className="text-[12px] font-bold text-navy-900">{customer.name}</p>
                            <p className="text-[10px] text-navy-400">{customer.addresses?.[0]?.city || "No address"}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <p className="text-[11px] text-navy-600">{customer.email}</p>
                        <p className="text-[10px] text-navy-400">{customer.phone}</p>
                      </td>
                      <td className="text-[11.5px] font-semibold">{customer.orderCount || 0}</td>
                      <td className="text-[11.5px] font-bold text-navy-900">{inr(customer.totalSpent || 0)}</td>
                      <td className="text-[10.5px] text-navy-500">{formatDate(customer.createdAt)}</td>
                      <td>
                        <span className={`badge ${customer.isActive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}>
                          {customer.isActive ? "Active" : "Deactivated"}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <button type="button" onClick={() => openDetail(customer)} className="rounded-lg p-2 text-navy-400 hover:bg-navy-900/5 hover:text-navy-800" aria-label="View customer">
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleStatus(customer)}
                            disabled={togglingId === customer._id}
                            className={`rounded-lg p-2 transition ${customer.isActive ? "text-navy-300 hover:bg-rose-50 hover:text-rose-600" : "text-emerald-500 hover:bg-emerald-50"}`}
                            aria-label={customer.isActive ? "Deactivate customer" : "Activate customer"}
                          >
                            {customer.isActive ? <UserX className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col items-center justify-between gap-3 border-t border-navy-900/[0.06] px-4 py-3 sm:flex-row">
              <p className="text-[10.5px] text-navy-400">Showing {customers.length} of {meta.total} customers</p>
              <Pagination page={page} pages={meta.pages} onChange={setPage} />
            </div>
          </>
        )}
      </div>

      <Modal
        open={Boolean(detail)}
        title={detail?.customer?.name || "Customer"}
        subtitle={detail?.customer?.email}
        onClose={() => setDetail(null)}
        size="lg"
      >
        {detail && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`badge ${detail.customer.isActive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}>
                {detail.customer.isActive ? "Active account" : "Deactivated"}
              </span>
              <span className="badge bg-navy-900/5 text-navy-600">Joined {formatDate(detail.customer.createdAt)}</span>
              <button
                type="button"
                onClick={() => toggleStatus(detail.customer)}
                disabled={togglingId === detail.customer._id}
                className={`btn btn-sm ml-auto ${detail.customer.isActive ? "bg-rose-600 text-white hover:bg-rose-700" : "bg-emerald-600 text-white hover:bg-emerald-700"}`}
              >
                {detail.customer.isActive ? <><UserX className="h-3.5 w-3.5" /> Deactivate</> : <><UserCheck className="h-3.5 w-3.5" /> Activate</>}
              </button>
            </div>

            {detailLoading ? (
              <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>
            ) : (
              <>
                <div className="grid gap-2 sm:grid-cols-3">
                  {[
                    { label: "Orders", value: detail.stats?.orderCount ?? 0 },
                    { label: "Total spent", value: inr(detail.stats?.totalSpent || 0) },
                    { label: "Delivered", value: detail.stats?.delivered ?? 0 },
                  ].map((s) => (
                    <div key={s.label} className="rounded-xl bg-cream p-3.5 text-center">
                      <p className="text-lg font-extrabold text-navy-900">{s.value}</p>
                      <p className="text-[9.5px] font-bold uppercase tracking-wider text-navy-400">{s.label}</p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-navy-900/[0.07] p-4">
                    <p className="admin-label">Contact</p>
                    <p className="flex items-center gap-2 text-[11.5px] text-navy-600"><Mail className="h-3.5 w-3.5 text-navy-400" /> {detail.customer.email}</p>
                    <p className="mt-1 flex items-center gap-2 text-[11.5px] text-navy-600"><Phone className="h-3.5 w-3.5 text-navy-400" /> {detail.customer.phone}</p>
                    <p className="mt-1 flex items-center gap-2 text-[11.5px] text-navy-600"><ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> {detail.customer.role}</p>
                  </div>
                  <div className="rounded-2xl border border-navy-900/[0.07] p-4">
                    <p className="admin-label">Addresses</p>
                    {detail.customer.addresses?.length ? (
                      detail.customer.addresses.map((address) => (
                        <p key={address._id} className="mt-1 flex items-start gap-1.5 text-[11px] leading-relaxed text-navy-600">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-400" />
                          {address.line1}, {address.city}, {address.state} — {address.pincode}
                        </p>
                      ))
                    ) : (
                      <p className="mt-1 text-[11px] text-navy-400">No saved addresses.</p>
                    )}
                  </div>
                </div>

                <div>
                  <p className="admin-label">Order history</p>
                  {detail.orders?.length ? (
                    <div className="divide-y divide-navy-900/[0.06] rounded-2xl border border-navy-900/[0.07]">
                      {detail.orders.map((order) => (
                        <div key={order._id} className="flex flex-wrap items-center gap-2 p-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-[11.5px] font-bold text-navy-900">{order.orderNumber}</p>
                            <p className="text-[10px] text-navy-400">{formatDateTime(order.createdAt)} · {order.items.length} items</p>
                          </div>
                          <span className="text-[11.5px] font-bold text-navy-900">{inr(order.total)}</span>
                          <StatusBadge status={order.orderStatus} />
                          <StatusBadge status={order.paymentStatus} type="payment" dot={false} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-xl bg-cream p-4 text-center text-[11px] text-navy-400">This customer hasn't ordered yet.</p>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
