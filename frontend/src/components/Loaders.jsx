import { Loader2, PackageOpen } from "lucide-react";
import { Link } from "react-router-dom";

export function Spinner({ className = "h-5 w-5", label }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Loader2 className={`${className} animate-spin`} />
      {label && <span className="text-sm font-semibold">{label}</span>}
    </span>
  );
}

export function PageLoader({ label = "Gathering the toys..." }) {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center gap-4">
      <div className="relative">
        <div className="h-14 w-14 animate-spin rounded-full border-2 border-navy-900/10 border-t-gold-400" />
        <span className="absolute inset-0 flex items-center justify-center text-xl">🧸</span>
      </div>
      <p className="text-sm font-medium text-navy-500">{label}</p>
    </div>
  );
}

export function ProductSkeletonGrid({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-3xl bg-white">
          <div className="skeleton aspect-square" />
          <div className="space-y-3 p-4">
            <div className="skeleton h-2.5 w-1/3 rounded-full" />
            <div className="skeleton h-4 w-4/5 rounded-full" />
            <div className="skeleton h-3 w-1/2 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon = PackageOpen, title, description, actionLabel, actionTo, children }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-navy-900/15 bg-white/60 px-6 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-sand text-navy-500">
        <Icon className="h-7 w-7" strokeWidth={1.5} />
      </div>
      <h3 className="text-2xl text-navy-900">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm leading-relaxed text-navy-500">{description}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-navy mt-6">
          {actionLabel}
        </Link>
      )}
      {children}
    </div>
  );
}

export function SkeletonLine({ className = "" }) {
  return <div className={`skeleton rounded-full ${className}`} />;
}
