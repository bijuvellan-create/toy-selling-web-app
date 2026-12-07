import { Star } from "lucide-react";

export default function RatingStars({ rating = 0, count, size = "sm", showValue = false, className = "" }) {
  const dimensions = size === "lg" ? "h-4.5 w-4.5" : size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${dimensions} ${
              star <= Math.round(rating) ? "fill-gold-400 text-gold-400" : "fill-navy-900/5 text-navy-900/15"
            }`}
            strokeWidth={1.6}
          />
        ))}
      </span>
      {showValue && <span className="text-xs font-bold text-navy-700">{Number(rating).toFixed(1)}</span>}
      {count !== undefined && <span className="text-[11.5px] font-medium text-navy-400">({count})</span>}
    </span>
  );
}
