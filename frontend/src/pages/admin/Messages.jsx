import { useEffect, useMemo, useState } from "react";
import {
  Archive,
  Check,
  Clock,
  Inbox,
  Loader2,
  Mail,
  MailOpen,
  MessageSquare,
  Phone,
  Reply,
  Search,
  Trash2,
  X,
} from "lucide-react";
import api, { getErrorMessage } from "../../lib/api";
import { formatDateTime, messageStatusClasses } from "../../lib/format";
import { MESSAGE_STATUSES } from "../../lib/constants";
import { useToast } from "../../context/ToastContext";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import StatusBadge from "../../components/StatusBadge";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";
import Pagination from "../../components/Pagination";

const STATUS_KEYS = ["all", ...MESSAGE_STATUSES];
const STATUS_LABELS = {
  all: "All",
  new: "New",
  read: "Read",
  replied: "Replied",
  archived: "Archived",
};

export default function AdminMessages() {
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });
  const [newCount, setNewCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("all");
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState(null);
  const [replyOpen, setReplyOpen] = useState(false);
  const [statusDraft, setStatusDraft] = useState("new");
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
      const { data } = await api.get(`/contact?${params.toString()}`);
      setMessages(data.messages || []);
      setMeta({ total: data.total || 0, pages: data.pages || 1 });
      setNewCount(data.newCount || 0);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load contact messages."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status, search]);

  const unreadOnPage = useMemo(() => messages.filter((m) => m.status === "new").length, [messages]);

  const openMessage = async (message) => {
    setSelected(message);
    setStatusDraft(message.status);
    setAdminNotes(message.adminNotes || "");
    setReplyOpen(false);

    if (message.status === "new") {
      try {
        const { data } = await api.put(`/contact/${message._id}`, { status: "read" });
        setSelected(data.contact);
        setStatusDraft("read");
        setMessages((prev) => prev.map((m) => (m._id === message._id ? data.contact : m)));
        setNewCount((prev) => Math.max(0, prev - 1));
      } catch {
        /* Marking as read is best-effort. */
      }
    }
  };

  const updateMessage = async (payload, successMessage) => {
    if (!selected) return null;
    setSaving(true);
    try {
      const { data } = await api.put(`/contact/${selected._id}`, payload);
      setSelected(data.contact);
      setStatusDraft(data.contact.status);
      setAdminNotes(data.contact.adminNotes || "");
      setMessages((prev) => prev.map((m) => (m._id === data.contact._id ? data.contact : m)));
      if (payload.status === "read" && selected.status === "new") setNewCount((prev) => Math.max(0, prev - 1));
      toast.success(successMessage || data.message);
      return data.contact;
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update this message."));
      return null;
    } finally {
      setSaving(false);
    }
  };

  const save = () => updateMessage({ status: statusDraft, adminNotes: adminNotes.trim() }, "Message updated");

  const archive = async () => {
    await updateMessage({ status: "archived" }, "Message archived");
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/contact/${deleteTarget._id}`);
      toast.success("Message deleted");
      if (selected?._id === deleteTarget._id) setSelected(null);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete this message."));
    } finally {
      setDeleting(false);
    }
  };

  const mailto = selected
    ? `mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject} — PlayNest`)}`
    : "#";

  return (
    <div>
      <AdminPageHeader
        eyebrow="Inbox"
        title="Contact messages"
        description="Everything families send through the contact form — questions, order help and little notes of joy."
      >
        <span className="badge bg-gold-50 text-gold-700">
          <Inbox className="h-3 w-3" /> {newCount} unread
        </span>
      </AdminPageHeader>

      <div className="rounded-2xl border border-navy-900/[0.07] bg-white">
        <div className="flex flex-col gap-3 border-b border-navy-900/[0.06] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="hide-scrollbar flex gap-1 overflow-x-auto rounded-full bg-cream p-1">
            {STATUS_KEYS.map((key) => (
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
                {key === "new" && newCount > 0 && (
                  <span className={`rounded-full px-1.5 text-[9px] ${status === key ? "bg-cream/20 text-cream" : "bg-gold-400 text-navy-950"}`}>
                    {newCount}
                  </span>
                )}
              </button>
            ))}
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
                placeholder="Name, email, subject or message"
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
        ) : messages.length === 0 ? (
          <div className="p-10 text-center">
            <Mail className="mx-auto h-8 w-8 text-navy-300" />
            <p className="mt-3 font-display text-xl text-navy-900">The inbox is clear</p>
            <p className="mt-1 text-xs text-navy-500">
              {unreadOnPage ? "Try another filter." : "New messages will land here as soon as they arrive."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-navy-900/[0.06]">
            {messages.map((message) => {
              const isNew = message.status === "new";
              return (
                <button
                  key={message._id}
                  type="button"
                  onClick={() => openMessage(message)}
                  className={`flex w-full flex-col gap-2 p-4 text-left transition hover:bg-navy-900/[0.02] sm:flex-row sm:items-center ${
                    isNew ? "bg-gold-50/30" : ""
                  }`}
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${isNew ? "bg-gold-400 text-navy-950" : "bg-sand text-navy-600"}`}>
                    {isNew ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={`text-[12px] text-navy-900 ${isNew ? "font-extrabold" : "font-bold"}`}>{message.name}</p>
                      <span className={`badge ${messageStatusClasses[message.status] || ""}`}>{message.status}</span>
                    </div>
                    <p className={`mt-0.5 text-[11.5px] ${isNew ? "font-bold text-navy-800" : "font-semibold text-navy-700"}`}>
                      {message.subject}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[10.5px] text-navy-400">{message.message}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <span className="text-[9.5px] text-navy-400">{formatDateTime(message.createdAt)}</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-navy-500">
                      Open <Reply className="h-3 w-3" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-col items-center justify-between gap-3 border-t border-navy-900/[0.06] px-4 py-3 sm:flex-row">
          <p className="text-[10.5px] text-navy-400">Showing {messages.length} of {meta.total} messages</p>
          <Pagination page={page} pages={meta.pages} onChange={setPage} />
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        title={selected ? selected.subject : "Message"}
        subtitle={selected ? `${selected.name} · ${formatDateTime(selected.createdAt)}` : ""}
        onClose={() => {
          setSelected(null);
          setReplyOpen(false);
        }}
        size="lg"
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={selected.status} type="message" />
              <span className="badge bg-navy-900/5 text-navy-600">{selected.phone || "No phone"}</span>
              <div className="ml-auto flex items-center gap-1">
                {selected.status !== "archived" && (
                  <button type="button" onClick={archive} disabled={saving} className="rounded-lg p-2 text-navy-400 transition hover:bg-navy-900/5 hover:text-navy-800" aria-label="Archive message" title="Archive">
                    <Archive className="h-4 w-4" />
                  </button>
                )}
                <button type="button" onClick={() => setDeleteTarget(selected)} className="rounded-lg p-2 text-navy-300 transition hover:bg-rose-50 hover:text-rose-600" aria-label="Delete message" title="Delete">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <a href={`mailto:${selected.email}`} className="rounded-2xl border border-navy-900/[0.07] p-3.5 transition hover:border-gold-300 hover:bg-gold-50/40">
                <p className="admin-label">Email</p>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] font-semibold text-navy-700"><Mail className="h-3.5 w-3.5 shrink-0 text-navy-400" /> {selected.email}</p>
              </a>
              <a href={`tel:${selected.phone}`} className="rounded-2xl border border-navy-900/[0.07] p-3.5 transition hover:border-gold-300 hover:bg-gold-50/40">
                <p className="admin-label">Phone</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold text-navy-700"><Phone className="h-3.5 w-3.5 shrink-0 text-navy-400" /> {selected.phone || "Not provided"}</p>
              </a>
              <div className="rounded-2xl border border-navy-900/[0.07] p-3.5">
                <p className="admin-label">Received</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold text-navy-700"><Clock className="h-3.5 w-3.5 shrink-0 text-navy-400" /> {formatDateTime(selected.createdAt)}</p>
              </div>
            </div>

            <div className="rounded-2xl bg-cream p-4">
              <p className="admin-label">Message</p>
              <p className="mt-1 whitespace-pre-wrap text-[12px] leading-relaxed text-navy-700">{selected.message}</p>
            </div>

            <div className="rounded-2xl border border-navy-900/[0.08] bg-[#F8F2E7] p-4">
              <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
                <div>
                  <label className="admin-label" htmlFor="msg-status">Status</label>
                  <select id="msg-status" value={statusDraft} onChange={(e) => setStatusDraft(e.target.value)} className="admin-input text-xs">
                    {MESSAGE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="admin-label" htmlFor="msg-notes">Internal notes</label>
                  <textarea
                    id="msg-notes"
                    rows={3}
                    maxLength={1000}
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Summarise the reply, next steps or anything the team should know…"
                    className="admin-input resize-none text-xs"
                  />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <a href={mailto} className="inline-flex items-center gap-1.5 text-[11px] font-bold text-navy-600 hover:text-gold-700">
                  <Reply className="h-3.5 w-3.5" /> Open in email app
                </a>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={save} disabled={saving} className="btn-outline btn-sm">
                    {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                    Save
                  </button>
                  <a
                    href={mailto}
                    onClick={() => {
                      setReplyOpen(true);
                      updateMessage({ status: "replied" }, "Marked as replied");
                    }}
                    className="btn-gold btn-sm"
                  >
                    <MessageSquare className="h-3.5 w-3.5" /> Reply
                  </a>
                </div>
              </div>
            </div>

            {replyOpen && (
              <p className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-[11px] font-semibold text-emerald-700">
                Marked as replied — your email app should have opened. Add internal notes above if you need to.
              </p>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this message?"
        message="The message and its internal notes will be permanently removed. This cannot be undone."
        confirmLabel="Delete message"
        loading={deleting}
        onConfirm={remove}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
