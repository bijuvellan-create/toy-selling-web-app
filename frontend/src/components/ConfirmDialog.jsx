import { AlertTriangle, X } from "lucide-react";
import { Spinner } from "./Loaders";

export default function ConfirmDialog({
  open,
  title = "Are you sure?",
  message,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  tone = "danger",
  loading = false,
  onConfirm,
  onClose,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-navy-950/55 backdrop-blur-sm"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md animate-fadeUp rounded-3xl bg-white p-6 shadow-lift">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1.5 text-navy-400 transition hover:bg-navy-900/5 hover:text-navy-800"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
        <div
          className={`mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
            tone === "danger" ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-600"
          }`}
        >
          <AlertTriangle className="h-6 w-6" strokeWidth={1.8} />
        </div>
        <h3 className="pr-8 text-xl text-navy-900">{title}</h3>
        {message && <p className="mt-2 text-sm leading-relaxed text-navy-500">{message}</p>}
        <div className="mt-6 flex justify-end gap-2.5">
          <button type="button" className="btn-outline btn-sm" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`btn btn-sm text-white ${
              tone === "danger" ? "bg-rose-600 hover:bg-rose-700" : "bg-amber-500 hover:bg-amber-600"
            }`}
          >
            {loading ? <Spinner className="h-4 w-4" /> : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
