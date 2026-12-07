export const inr = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export const compactNumber = (value) => {
  const n = Number(value) || 0;
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`;
  return String(n);
};

export const formatDate = (date, options = {}) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  });
};

export const formatDateTime = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export const toInputDate = (date) => (date ? new Date(date).toISOString().slice(0, 10) : "");

export const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");

export const orderStatusClasses = {
  Pending: "bg-amber-50 text-amber-700 border border-amber-200",
  Confirmed: "bg-sky-50 text-sky-700 border border-sky-200",
  Processing: "bg-indigo-50 text-indigo-700 border border-indigo-200",
  Shipped: "bg-blue-50 text-blue-700 border border-blue-200",
  Delivered: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  Cancelled: "bg-rose-50 text-rose-700 border border-rose-200",
};

export const paymentStatusClasses = {
  paid: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  failed: "bg-rose-50 text-rose-700 border border-rose-200",
  refunded: "bg-slate-100 text-slate-600 border border-slate-200",
};

export const requirementStatusClasses = {
  New: "bg-amber-50 text-amber-700 border border-amber-200",
  Contacted: "bg-sky-50 text-sky-700 border border-sky-200",
  "In Progress": "bg-indigo-50 text-indigo-700 border border-indigo-200",
  Completed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 border border-rose-200",
};

export const messageStatusClasses = {
  new: "bg-amber-50 text-amber-700 border border-amber-200",
  read: "bg-sky-50 text-sky-700 border border-sky-200",
  replied: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  archived: "bg-slate-100 text-slate-600 border border-slate-200",
};
