import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, pages, onChange, className = "" }) {
  if (!pages || pages <= 1) return null;

  const numbers = [];
  const start = Math.max(1, Math.min(page - 1, pages - 2));
  const end = Math.min(pages, Math.max(page + 1, 3));
  for (let i = start; i <= end; i += 1) numbers.push(i);

  return (
    <nav className={`flex flex-wrap items-center justify-center gap-1.5 ${className}`} aria-label="Pagination">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, page - 1))}
        disabled={page <= 1}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-navy-900/10 bg-white text-navy-600 transition hover:border-navy-900/25 hover:text-navy-900 disabled:opacity-40"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {start > 1 && (
        <>
          <PageButton value={1} active={page === 1} onClick={onChange} />
          {start > 2 && <span className="px-1 text-navy-300">…</span>}
        </>
      )}

      {numbers.map((n) => (
        <PageButton key={n} value={n} active={page === n} onClick={onChange} />
      ))}

      {end < pages && (
        <>
          {end < pages - 1 && <span className="px-1 text-navy-300">…</span>}
          <PageButton value={pages} active={page === pages} onClick={onChange} />
        </>
      )}

      <button
        type="button"
        onClick={() => onChange(Math.min(pages, page + 1))}
        disabled={page >= pages}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-navy-900/10 bg-white text-navy-600 transition hover:border-navy-900/25 hover:text-navy-900 disabled:opacity-40"
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}

function PageButton({ value, active, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick(value)}
      aria-current={active ? "page" : undefined}
      className={`h-9 min-w-9 rounded-full px-2.5 text-xs font-bold transition ${
        active
          ? "bg-navy-900 text-cream shadow-sm"
          : "border border-navy-900/10 bg-white text-navy-600 hover:border-navy-900/25 hover:text-navy-900"
      }`}
    >
      {value}
    </button>
  );
}
