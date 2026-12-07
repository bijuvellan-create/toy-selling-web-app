import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

export default function PageHero({ eyebrow, title, accent, description, breadcrumbs = [], children }) {
  return (
    <section className="relative overflow-hidden bg-navy-950 text-cream">
      <div className="surface-grain absolute inset-0 opacity-20" />
      <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gold-400/10 blur-3xl" />
      <div className="absolute -bottom-32 left-10 h-72 w-72 rounded-full bg-sky/10 blur-3xl" />
      <div className="container-x relative py-12 sm:py-16 lg:py-20">
        {breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-[11px] text-cream/45">
            {breadcrumbs.map((crumb, i) => (
              <span key={`${crumb.label}-${i}`} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight className="h-3 w-3" />}
                {crumb.to ? (
                  <Link to={crumb.to} className="transition hover:text-gold-300">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-cream/80">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        {eyebrow && <p className="eyebrow text-gold-300">{eyebrow}</p>}
        <h1 className="mt-3 max-w-3xl text-balance text-4xl font-light leading-[1.03] tracking-tight sm:text-5xl lg:text-[62px]">
          {title} {accent && <em className="italic text-gold-400">{accent}</em>}
        </h1>
        {description && (
          <p className="mt-4 max-w-xl text-[13.5px] leading-relaxed text-cream/60 sm:text-sm">{description}</p>
        )}
        {children && <div className="mt-7">{children}</div>}
      </div>
    </section>
  );
}
