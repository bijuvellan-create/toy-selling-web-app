import { Minus, Plus } from "lucide-react";

export default function QuantityStepper({ value, onChange, min = 1, max = 99, size = "md", disabled = false }) {
  const small = size === "sm";
  const button = `flex items-center justify-center text-navy-600 transition hover:bg-navy-900/5 hover:text-navy-900 disabled:cursor-not-allowed disabled:opacity-35 ${
    small ? "h-8 w-8" : "h-10 w-10"
  }`;
  return (
    <div className={`inline-flex items-center rounded-full border border-navy-900/15 bg-white ${small ? "h-8" : "h-10"}`}>
      <button
        type="button"
        className={`${button} rounded-l-full`}
        onClick={() => onChange(Math.max(min, Number(value) - 1))}
        disabled={disabled || Number(value) <= min}
        aria-label="Decrease quantity"
      >
        <Minus className={small ? "h-3 w-3" : "h-3.5 w-3.5"} />
      </button>
      <span className={`min-w-7 text-center font-bold text-navy-900 ${small ? "text-xs" : "text-sm"}`}>{value}</span>
      <button
        type="button"
        className={`${button} rounded-r-full`}
        onClick={() => onChange(Math.min(max, Number(value) + 1))}
        disabled={disabled || Number(value) >= max}
        aria-label="Increase quantity"
      >
        <Plus className={small ? "h-3 w-3" : "h-3.5 w-3.5"} />
      </button>
    </div>
  );
}
