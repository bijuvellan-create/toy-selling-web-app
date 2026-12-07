import { useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  Check,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Search,
  Sparkles,
  Trash2,
  Wallet,
  Wand2,
  X,
} from "lucide-react";
import api, { getErrorMessage } from "../../lib/api";
import { formatDate, formatDateTime, inr } from "../../lib/format";
import { REQUIREMENT_STATUSES } from "../../lib/constants";
import { useToast } from "../../context/ToastContext";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import StatusBadge from "../../components/StatusBadge";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";
import Pagination from "../../components/Pagination";

const STATUS_KEYS = ["all", ...REQUIREMENT_STATUSES];

const STATUS_LABELS = {
  all: "All",
  New: "New",
  Contacted: "Contacted",
  "In Progress": "In progress",
  Completed: "Completed",
  Rejected: "Rejected",
};

export default function AdminRequirements() {
  const toast = useToast();
  const [requirements, setRequirements] = useState([]);
  const [counts, setCounts] = useState({});
  const [meta, setMeta] = useState({ total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("all");
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState(null);
  const [statusDraft, setStatusDraft] = useState("New");
  const [adminNotes, setAdminNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (status !== "all") params.set("status", status);
      if (search) params.set("search", search);
      const { data } = await api.get(`/requirements?${params.toString()}`);
      setRequirements(data.requirements || []);
      setCounts(data.counts || {});
      setMeta({ total: data.total || 0, pages: data.pages || 1 });
    } catch (err) {
      setError(getErrorMessage(err, "Could not load customer requirements."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status, search]);

  const totalCount = useMemo(
    () => Object.values(counts).reduce((sum, value) => sum + Number(value || 0), 0),
    [counts]
  );

  const openDetail = (requirement) => {
    setSelected(requirement);
    setStatusDraft(requirement.status || "New");
    setAdminNotes(requirement.adminNotes || "");
  };

  const save = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const { data } = await api.put(`/requirements/${selected._id}`, {
        status: statusDraft,
        adminNotes: adminNotes.trim(),
      });
      toast.success(data.message || "Requirement updated");
      setSelected(data.requirement);
      setRequirements((prev) => prev.map((r) => (r._id === data.requirement._id ? data.requirement : r)));
      setCounts((prev) => {
        if (statusDraft === selected.status) return prev;
        const next = { ...prev };
        next[selected.status] = Math.max(0, (next[selected.status] || 0) - 1);
        next[statusDraft] = (next[statusDraft] || 0) + 1;
        return next;
      });
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update this requirement."));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/requirements/${deleteTarget._id}`);
      toast.success("Requirement deleted");
      if (selected?._id === deleteTarget._id) setSelected(null);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete this requirement."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Hunting for toys"
        title="Customer requirements"
        description="Special requests, custom orders and product enquiries from families. Keep them moving and add private notes for your team."
      />

      <div className="rounded-2xl border border-navy-900/[0.07] bg-white">
        <div className="flex flex-col gap-3 border-b border-navy-900/[0.06] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="hide-scrollbar flex gap-1 overflow-x-auto rounded-full bg-cream p-1">
            {STATUS_KEYS.map((key) => {
              const count = key === "all" ? totalCount : counts[key] || 0;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setStatus(key);
                    setPage(1);
                  }}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                    status === key ? "bg-navy-900 text-cream" : "text-navy-500 hover:text-navy-900"
                  }`}
                >
                  {STATUS_LABELS[key] || key}
                  {count > 0 && (
                    <span className={`rounded-full px-1.5 text-[9px] ${status === key ? "bg-cream/20 text-cream" : "bg-navy-900/[0.06] text-navy-500"}`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearch(searchDraft.trim());
              setPage(1);
            }}
            className="flex w-full items-center gap-2 lg:w-auto"
          >
            <div className="relative flex-1 lg:w-64">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy-400" />
              <input
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
                placeholder="Name, email, toy or keyword"
                className="admin-input py-2 pl-9 text-xs"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchDraft("");
                    setSearch("");
                    setPage(1);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-navy-300 hover:text-navy-600"
                  aria-label="Clear search"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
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
          <div className="space-y-2 p-4">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}
          </div>
        ) : requirements.length === 0 ? (
          <div className="p-10 text-center">
            <Wand2 className="mx-auto h-8 w-8 text-navy-300" />
            <p className="mt-3 font-display text-xl text-navy-900">No requests here</p>
            <p className="mt-1 text-xs text-navy-500">Try a different status or search term.</p>
          </div>
        ) : (
          <div className="divide-y divide-navy-900/[0.06]">
            {requirements.map((requirement) => (
              <div key={requirement._id} className="flex flex-col gap-3 p-4 transition hover:bg-navy-900/[0.015] sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand text-[11px] font-extrabold text-navy-700">
                    {requirement.name?.charAt(0)?.toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[12px] font-bold text-navy-900">{requirement.name}</p>
                      <StatusBadge status={requirement.status} type="requirement" />
                      {requirement.source && requirement.source !== "special-request" && (
                        <span className="badge bg-sky/60 text-navy-600">{requirement.source}</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] font-semibold text-navy-700">
                      {requirement.requestedProduct}
                      {requirement.category ? <span className="font-normal text-navy-400"> · {requirement.category}</span> : null}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[10.5px] text-navy-400">{requirement.requirements}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9.5px] text-navy-400">
                      <span>{requirement.email}</span>
                      <span>{requirement.phone}</span>
                      <span>{formatDate(requirement.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pl-13 sm:pl-0">
                  <div className="text-right">
                    {requirement.budget > 0 && (
                      <p className="text-[11px] font-bold text-navy-900">{inr(requirement.budget)}</p>
                    )}
                    <p className="text-[9.5px] text-navy-400">
                      {requirement.preferredDeliveryDate ? `By ${formatDate(requirement.preferredDeliveryDate)}` : "No deadline"}
                    </p>
                  </div>
                  <button type="button" onClick={() => openDetail(requirement)} className="btn-outline btn-sm py-2">
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col items-center justify-between gap-3 border-t border-navy-900/[0.06] px-4 py-3 sm:flex-row">
          <p className="text-[10.5px] text-navy-400">Showing {requirements.length} of {meta.total} requests</p>
          <Pagination page={page} pages={meta.pages} onChange={setPage} />
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        title={selected ? selected.requestedProduct : "Requirement"}
        subtitle={selected ? `${selected.name} · ${formatDateTime(selected.createdAt)}` : ""}
        onClose={() => setSelected(null)}
        size="lg"
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={selected.status} type="requirement" />
              {selected.category && <span className="badge bg-sky/60 text-navy-600">{selected.category}</span>}
              {selected.budget > 0 && (
                <span className="badge bg-gold-50 text-gold-700"><Wallet className="h-3 w-3" /> {inr(selected.budget)}</span>
              )}
              {selected.preferredDeliveryDate && (
                <span className="badge bg-navy-900/5 text-navy-600"><CalendarClock className="h-3 w-3" /> By {formatDate(selected.preferredDeliveryDate)}</span>
              )}
              <button
                type="button"
                onClick={() => setDeleteTarget(selected)}
                className="ml-auto rounded-lg p-2 text-navy-300 transition hover:bg-rose-50 hover:text-rose-600"
                aria-label="Delete requirement"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <a href={`mailto:${selected.email}`} className="rounded-2xl border border-navy-900/[0.07] p-3.5 transition hover:border-gold-300 hover:bg-gold-50/40">
                <p className="admin-label">Email</p>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] font-semibold text-navy-700"><Mail className="h-3.5 w-3.5 shrink-0 text-navy-400" /> {selected.email}</p>
              </a>
              <a href={`tel:${selected.phone}`} className="rounded-2xl border border-navy-900/[0.07] p-3.5 transition hover:border-gold-300 hover:bg-gold-50/40">
                <p className="admin-label">Phone</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold text-navy-700"><Phone className="h-3.5 w-3.5 shrink-0 text-navy-400" /> {selected.phone}</p>
              </a>
              <div className="rounded-2xl border border-navy-900/[0.07] p-3.5">
                <p className="admin-label">Source</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold capitalize text-navy-700"><Sparkles className="h-3.5 w-3.5 shrink-0 text-navy-400" /> {(selected.source || "special request").replace(/-/g, " ")}</p>
              </div>
            </div>

            <div className="rounded-2xl bg-cream p-4">
              <p className="admin-label">What they're looking for</p>
              <p className="mt-1 whitespace-pre-wrap text-[12px] leading-relaxed text-navy-700">{selected.requirements}</p>
              {selected.notes && (
                <p className="mt-3 rounded-xl bg-white px-3 py-2 text-[11px] italic leading-relaxed text-navy-500">
                  Customer note: “{selected.notes}”
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-navy-900/[0.08] bg-[#F8F2E7] p-4">
              <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
                <div>
                  <label className="admin-label" htmlFor="req-status">Status</label>
                  <select id="req-status" value={statusDraft} onChange={(e) => setStatusDraft(e.target.value)} className="admin-input text-xs">
                    {REQUIREMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="admin-label" htmlFor="req-notes">Internal notes</label>
                  <textarea
                    id="req-notes"
                    rows={3}
                    maxLength={1000}
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Add a private note for the team — sourcing options, price quoted, follow-up date…"
                    className="admin-input resize-none text-xs"
                  />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <a href={`mailto:${selected.email}?subject=${encodeURIComponent(`Your PlayNest request — ${selected.requestedProduct}`)}`} className="inline-flex items-center gap-1.5 text-[11px] font-bold text-navy-600 hover:text-gold-700">
                  <MessageSquare className="h-3.5 w-3.5" /> Reply by email
                </a>
                <button type="button" onClick={save} disabled={saving} className="btn-gold btn-sm">
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                  {saving ? "Saving…" : "Save update"}
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this requirement?"
        message="The request and its internal notes will be permanently removed. This cannot be undone."
        confirmLabel="Delete request"
        loading={deleting}
        onConfirm={remove}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
