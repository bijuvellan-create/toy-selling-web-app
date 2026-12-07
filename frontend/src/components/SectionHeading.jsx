import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function SectionHeading({ eyebrow, title, accent, description, actionLabel, actionTo, align = "left", light = false, className = "" }) {
  return (
    <div className={`flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between ${className}`}>
      <div className={`max-w-2xl ${align === "center" ? "mx-auto text-center sm:mx-auto" : ""}`}>
        {eyebrow && (
          <p className={`eyebrow mb-3 ${light ? "text-gold-300" : "text-gold-600"}`}>
            <span className={`mr-2 inline-block h-px w-6 align-middle ${light ? "bg-gold-300/60" : "bg-gold-500/60"}`} />
            {eyebrow}
          </p>
        )}
        <h2
          className={`text-balance text-3xl leading-[1.08] sm:text-4xl lg:text-[44px] ${
            light ? "text-cream" : "text-navy-900"
          }`}
        >
          {title} {accent && <em className="font-light italic text-gold-400">{accent}</em>}
        </h2>
        {description && (
          <p className={`mt-3 max-w-xl text-sm leading-relaxed sm:text-[15px] ${light ? "text-cream/65" : "text-navy-500"} ${align === "center" ? "mx-auto" : ""}`}>
            {description}
          </p>
        )}
      </div>
      {actionLabel && actionTo && (
        <Link to={actionTo} className={`link-arrow shrink-0 ${light ? "text-cream hover:text-gold-300" : ""}`}>
          {actionLabel}
          <span className={`flex h-7 w-7 items-center justify-center rounded-full border transition group-hover:translate-x-0.5 ${light ? "border-cream/25" : "border-navy-900/15"}`}>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      )}
    </div>
  );
}
