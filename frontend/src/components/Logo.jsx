import { Link } from "react-router-dom";

export function LogoMark({ className = "h-10 w-10" }) {
  return (
    <span className={`relative flex items-center justify-center rounded-full bg-gold-400 ring-1 ring-gold-500/40 ${className}`}>
      <svg viewBox="0 0 40 40" className="h-[72%] w-[72%]" aria-hidden="true">
        <circle cx="14" cy="11" r="4.6" fill="#0A1728" />
        <circle cx="26" cy="11" r="4.6" fill="#0A1728" />
        <circle cx="8.5" cy="19" r="3.4" fill="#0A1728" />
        <circle cx="31.5" cy="19" r="3.4" fill="#0A1728" />
        <path
          d="M20 17c-6.4 0-11 5.6-11 11.6 0 4 3.1 6.4 6.8 6.4 2 0 3.1-1.4 4.2-1.4s2.2 1.4 4.2 1.4c3.7 0 6.8-2.4 6.8-6.4C31 22.6 26.4 17 20 17Z"
          fill="#0A1728"
        />
        <circle cx="16" cy="26" r="1.5" fill="#E9B44C" />
        <circle cx="24" cy="26" r="1.5" fill="#E9B44C" />
        <path d="M18 30c1.2 1 2.8 1 4 0" stroke="#E9B44C" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export default function Logo({ light = false, compact = false, className = "" }) {
  return (
    <Link to="/" className={`group inline-flex items-center gap-2.5 ${className}`} aria-label="PlayNest home">
      <LogoMark className="h-10 w-10 transition-transform duration-500 group-hover:-rotate-6" />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[23px] font-semibold tracking-[-0.03em] ${light ? "text-cream" : "text-navy-900"}`}>
          Play<span className="text-gold-400">Nest</span>
        </span>
        {!compact && (
          <span className={`mt-1 text-[6.5px] font-bold uppercase tracking-[0.34em] ${light ? "text-cream/55" : "text-navy-500"}`}>
            Play · Learn · Grow
          </span>
        )}
      </span>
    </Link>
  );
}
