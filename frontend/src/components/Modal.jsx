import { useEffect } from "react";
import { X } from "lucide-react";

export default function Modal({ open, title, subtitle, onClose, children, size = "md", footer }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const widths = {
    sm: "max-w-md",
    md: "max-w-2xl",
    lg: "max-w-4xl",
    xl: "max-w-6xl",
  };

  return (
    <div className="fixed inset-0 z-[95] flex items-start justify-center overflow-y-auto p-4 sm:items-center sm:p-6">
      <button
        type="button"
        className="fixed inset-0 bg-navy-950/55 backdrop-blur-sm"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative my-4 w-full ${widths[size]} animate-fadeUp rounded-3xl bg-white shadow-lift sm:my-0`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-navy-900/[0.07] px-5 py-4 sm:px-6">
          <div>
            {title && <h2 className="text-xl text-navy-900 sm:text-2xl">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-[12px] text-navy-500">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-navy-400 transition hover:bg-navy-900/5 hover:text-navy-800"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[calc(100vh-13rem)] overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <div className="border-t border-navy-900/[0.07] px-5 py-4 sm:px-6">{footer}</div>}
      </div>
    </div>
  );
}
