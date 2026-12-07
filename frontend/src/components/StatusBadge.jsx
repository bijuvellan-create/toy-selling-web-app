import { orderStatusClasses, paymentStatusClasses, requirementStatusClasses, messageStatusClasses } from "../lib/format";

const MAPS = {
  order: orderStatusClasses,
  payment: paymentStatusClasses,
  requirement: requirementStatusClasses,
  message: messageStatusClasses,
};

export default function StatusBadge({ status, type = "order", dot = true, className = "" }) {
  const tone = MAPS[type]?.[status] || "bg-slate-100 text-slate-600 border border-slate-200";
  return (
    <span className={`badge capitalize ${tone} ${className}`}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />}
      {status}
    </span>
  );
}
