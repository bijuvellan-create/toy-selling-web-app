import { useEffect, useMemo, useState } from "react";
import {
  BadgePercent,
  CalendarDays,
  Check,
  Copy,
  Infinity as InfinityIcon,
  Loader2,
  Pencil,
  Plus,
  Search,
  Tag,
  TicketPercent,
  Trash2,
} from "lucide-react";
import api, { getErrorMessage } from "../../lib/api";
import { formatDate, inr, toInputDate } from "../../lib/format";
import { useToast } from "../../context/ToastContext";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";

const EMPTY_FORM = {
  code: "",
  description: "",
  discountType: "percentage",
  discountValue: "",
  minOrderValue: "",
  maxDiscount: "",
  expiresAt: "",
  usageLimit: "",
  isActive: true,
};

const getCouponState = (coupon) => {
  if (!coupon.isActive) return { key: "paused", label: "Paused", className: "bg-slate-100 text-slate-600" };
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { key: "expired", label: "Expired", className: "bg-rose-50 text-rose-600" };
  }
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
    return { key: "used", label: "Used up", className: "bg-amber-50 text-amber-700" };
  }
  return { key: "active", label: "Active", className: "bg-emerald-50 text-emerald-700" };
};

const discountLabel = (coupon) =>
  coupon.discountType === "percentage" ? `${coupon.discountValue}% off` : `${inr(coupon.discountValue)} off`;

export default function AdminCoupons() {
  const toast = useToast();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/coupons");
      setCoupons(data.coupons || []);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load coupons."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const counts = { active: 0, paused: 0, expired: 0, used: 0 };
    coupons.forEach((coupon) => {
      counts[getCouponState(coupon).key] += 1;
    });
    return counts;
  }, [coupons]);

  const filtered = useMemo(
    () =>
      coupons.filter((coupon) => {
        const state = getCouponState(coupon).key;
        if (filter !== "all" && state !== filter) return false;
        if (!search.trim()) return true;
        const haystack = `${coupon.code} ${coupon.description || ""}`.toLowerCase();
        return haystack.includes(search.trim().toLowerCase());
      }),
    [coupons, filter, search]
  );

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM });
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (coupon) => {
    setEditing(coupon);
    setForm({
      code: coupon.code || "",
      description: coupon.description || "",
      discountType: coupon.discountType || "percentage",
      discountValue: coupon.discountValue ?? "",
      minOrderValue: coupon.minOrderValue ?? "",
      maxDiscount: coupon.maxDiscount ?? "",
      expiresAt: toInputDate(coupon.expiresAt),
      usageLimit: coupon.usageLimit ?? "",
      isActive: Boolean(coupon.isActive),
    });
    setFormError("");
    setModalOpen(true);
  };

  const set = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const save = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.expiresAt) {
      setFormError("Choose an expiry date for this coupon.");
      return;
    }
    if (form.discountType === "percentage" && Number(form.discountValue) > 100) {
      setFormError("A percentage discount cannot be more than 100%.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        code: form.code.trim().toUpperCase(),
        description: form.description.trim(),
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minOrderValue: Number(form.minOrderValue) || 0,
        maxDiscount: Number(form.maxDiscount) || 0,
        usageLimit: Number(form.usageLimit) || 0,
        isActive: form.isActive,
        expiresAt: new Date(`${form.expiresAt}T23:59:59`).toISOString(),
      };
      if (editing) {
        await api.put(`/coupons/${editing._id}`, payload);
        toast.success("Coupon updated");
      } else {
        await api.post("/coupons", payload);
        toast.success("Coupon created");
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(getErrorMessage(err, "Could not save this coupon."));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (coupon) => {
    setTogglingId(coupon._id);
    try {
      const { data } = await api.put(`/coupons/${coupon._id}`, { isActive: !coupon.isActive });
      setCoupons((prev) => prev.map((c) => (c._id === coupon._id ? data.coupon : c)));
      toast.info(`${coupon.code} ${coupon.isActive ? "paused" : "activated"}`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update this coupon."));
    } finally {
      setTogglingId(null);
    }
  };

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`${code} copied`);
    } catch {
      toast.error("Could not copy the code. Please copy it manually.");
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/coupons/${deleteTarget._id}`);
      toast.success("Coupon deleted");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete this coupon."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Little thank-yous"
        title="Coupons"
        description="Create offers that make a family's day. Percentage or flat discounts, minimum spends, expiry and usage limits all work at checkout."
      >
        <button type="button" onClick={openCreate} className="btn-gold btn-sm">
          <Plus className="h-3.5 w-3.5" /> New coupon
        </button>
      </AdminPageHeader>

      <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { key: "active", label: "Active", value: stats.active, tone: "bg-emerald-50 text-emerald-700" },
          { key: "paused", label: "Paused", value: stats.paused, tone: "bg-slate-100 text-slate-600" },
          { key: "expired", label: "Expired", value: stats.expired, tone: "bg-rose-50 text-rose-600" },
          { key: "used", label: "Used up", value: stats.used, tone: "bg-amber-50 text-amber-700" },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(filter === item.key ? "all" : item.key)}
            className={`rounded-2xl border p-3.5 text-left transition ${
              filter === item.key ? "border-gold-400 bg-gold-50/40 ring-2 ring-gold-400/20" : "border-navy-900/[0.07] bg-white hover:border-navy-900/20"
            }`}
          >
            <span className={`inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${item.tone}`}>{item.label}</span>
            <p className="mt-2 text-xl font-extrabold text-navy-900">{item.value}</p>
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search coupon code or description"
            className="admin-input py-2 pl-9 text-xs"
          />
        </div>
        {filter !== "all" && (
          <button type="button" onClick={() => setFilter("all")} className="btn-outline btn-sm py-2">
            Clear filter
          </button>
        )}
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
          <p className="text-sm text-rose-600">{error}</p>
          <button type="button" onClick={load} className="btn-navy btn-sm mt-3">Retry</button>
        </div>
      ) : loading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-44 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-navy-900/15 bg-white p-10 text-center">
          <TicketPercent className="mx-auto h-8 w-8 text-navy-300" />
          <p className="mt-3 font-display text-xl text-navy-900">No coupons here</p>
          <p className="mt-1 text-xs text-navy-500">Create a little thank-you for your customers.</p>
          <button type="button" onClick={openCreate} className="btn-gold btn-sm mt-4">Create coupon</button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((coupon) => {
            const state = getCouponState(coupon);
            const usagePercent = coupon.usageLimit > 0 ? Math.min(100, Math.round((coupon.usedCount / coupon.usageLimit) * 100)) : 0;
            return (
              <article key={coupon._id} className="relative overflow-hidden rounded-2xl border border-navy-900/[0.07] bg-white">
                <div className="relative flex items-start justify-between gap-3 bg-navy-950 px-4 py-3.5 text-cream">
                  <div className="surface-grain pointer-events-none absolute inset-0 opacity-15" />
                  <div className="relative">
                    <div className="flex items-center gap-1.5">
                      <TicketPercent className="h-3.5 w-3.5 text-gold-300" />
                      <p className="font-mono text-[15px] font-bold tracking-[0.12em] text-gold-300">{coupon.code}</p>
                    </div>
                    <p className="mt-0.5 text-[10px] text-cream/45">{coupon.description || "No description"}</p>
                  </div>
                  <div className="relative flex items-center gap-0.5">
                    <button type="button" onClick={() => copyCode(coupon.code)} className="rounded-lg p-1.5 text-cream/50 hover:bg-white/10 hover:text-cream" aria-label={`Copy ${coupon.code}`}>
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => openEdit(coupon)} className="rounded-lg p-1.5 text-cream/50 hover:bg-white/10 hover:text-cream" aria-label={`Edit ${coupon.code}`}>
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xl font-extrabold tracking-tight text-navy-900">{discountLabel(coupon)}</p>
                      <p className="mt-0.5 text-[10.5px] text-navy-400">
                        {coupon.minOrderValue > 0 ? `On orders above ${inr(coupon.minOrderValue)}` : "On every order"}
                      </p>
                    </div>
                    <span className={`badge ${state.className}`}>{state.label}</span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-[10.5px] text-navy-500">
                    <p className="flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-navy-400" />
                      Expires {formatDate(coupon.expiresAt)}
                    </p>
                    {coupon.maxDiscount > 0 && (
                      <p className="flex items-center gap-1.5">
                        <BadgePercent className="h-3.5 w-3.5 text-navy-400" />
                        Max discount {inr(coupon.maxDiscount)}
                      </p>
                    )}
                    <p className="flex items-center gap-1.5">
                      {coupon.usageLimit > 0 ? (
                        <>
                          <Tag className="h-3.5 w-3.5 text-navy-400" />
                          {coupon.usedCount} of {coupon.usageLimit} uses
                        </>
                      ) : (
                        <>
                          <InfinityIcon className="h-3.5 w-3.5 text-navy-400" />
                          {coupon.usedCount} uses · unlimited
                        </>
                      )}
                    </p>
                  </div>

                  {coupon.usageLimit > 0 && (
                    <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-navy-900/[0.07]">
                      <div className="h-full rounded-full bg-gold-400" style={{ width: `${usagePercent}%` }} />
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between border-t border-navy-900/[0.06] pt-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(coupon)}
                      disabled={togglingId === coupon._id}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${coupon.isActive ? "bg-emerald-500" : "bg-navy-200"} disabled:opacity-60`}
                      aria-label={coupon.isActive ? "Pause coupon" : "Activate coupon"}
                    >
                      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${coupon.isActive ? "translate-x-4.5" : "translate-x-1"}`} />
                    </button>
                    <span className="text-[10px] font-semibold text-navy-400">{coupon.isActive ? "Live at checkout" : "Paused"}</span>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(coupon)}
                      className="rounded-lg p-1.5 text-navy-300 transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${coupon.code}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? "Edit coupon" : "Create a coupon"}
        subtitle="The code is case-insensitive at checkout. Everything is validated again on the server."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={save}>
          {formError && <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] font-semibold text-rose-700">{formError}</div>}
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="admin-label">Coupon code</label>
              <input
                required
                minLength={3}
                value={form.code}
                onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                className="admin-input font-mono uppercase tracking-wider"
                placeholder="PLAY500"
              />
            </div>
            <div>
              <label className="admin-label">Discount type</label>
              <select value={form.discountType} onChange={set("discountType")} className="admin-input">
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Flat amount (₹)</option>
              </select>
            </div>
            <div>
              <label className="admin-label">Discount value</label>
              <input
                type="number"
                min="1"
                max={form.discountType === "percentage" ? 100 : undefined}
                step="1"
                required
                value={form.discountValue}
                onChange={set("discountValue")}
                className="admin-input"
                placeholder={form.discountType === "percentage" ? "15" : "500"}
              />
            </div>
            <div>
              <label className="admin-label">Minimum order (₹)</label>
              <input type="number" min="0" step="1" value={form.minOrderValue} onChange={set("minOrderValue")} className="admin-input" placeholder="0" />
            </div>
            <div>
              <label className="admin-label">Max discount (₹) <span className="normal-case tracking-normal text-navy-300">optional cap</span></label>
              <input type="number" min="0" step="1" value={form.maxDiscount} onChange={set("maxDiscount")} className="admin-input" placeholder="0 = no cap" />
            </div>
            <div>
              <label className="admin-label">Usage limit</label>
              <input type="number" min="0" step="1" value={form.usageLimit} onChange={set("usageLimit")} className="admin-input" placeholder="0 = unlimited" />
            </div>
            <div>
              <label className="admin-label">Expires on</label>
              <input
                type="date"
                required
                min={toInputDate(new Date())}
                value={form.expiresAt}
                onChange={set("expiresAt")}
                className="admin-input"
              />
            </div>
            <label className="flex items-end gap-2 pb-2.5 text-[11.5px] font-semibold text-navy-600">
              <input type="checkbox" checked={form.isActive} onChange={set("isActive")} className="h-4 w-4 rounded border-navy-900/20 text-gold-500 focus:ring-gold-400" />
              Active at checkout
            </label>
            <div className="sm:col-span-2">
              <label className="admin-label">Description</label>
              <input value={form.description} onChange={set("description")} className="admin-input" placeholder="A little extra joy on your first order" maxLength={140} />
            </div>
          </div>

          {editing && (
            <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-[10.5px] text-navy-500">
              Used <strong>{editing.usedCount}</strong> times so far. Changing the code won't affect past orders.
            </p>
          )}

          <div className="mt-5 flex justify-end gap-2 border-t border-navy-900/[0.07] pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline btn-sm">Cancel</button>
            <button type="submit" disabled={saving} className="btn-gold btn-sm">
              {saving ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving…</> : <><Check className="h-3.5 w-3.5" /> {editing ? "Save changes" : "Create coupon"}</>}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this coupon?"
        message={`“${deleteTarget?.code}” will stop working immediately. Past orders that used it are not affected.`}
        confirmLabel="Delete coupon"
        loading={deleting}
        onConfirm={remove}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
