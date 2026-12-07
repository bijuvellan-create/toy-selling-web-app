import { Link } from "react-router-dom";

export default function AdminPageHeader({ eyebrow, title, description, action, actionTo, children }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-gold-700">{eyebrow}</p>}
        <h2 className="mt-1 text-2xl font-normal tracking-tight text-navy-900 sm:text-[30px]">{title}</h2>
        {description && <p className="mt-1 max-w-xl text-[12px] leading-relaxed text-navy-500">{description}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {action && actionTo && (
          <Link to={actionTo} className="btn-navy btn-sm">
            {action}
          </Link>
        )}
        {children}
      </div>
    </div>
  );
}
