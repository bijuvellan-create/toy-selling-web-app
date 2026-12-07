export default function StatCard({ icon: Icon, label, value, hint, tone = "gold", trend }) {
  const tones = {
    gold: "bg-gold-100 text-gold-700",
    navy: "bg-navy-900 text-cream",
    sky: "bg-sky/60 text-navy-700",
    green: "bg-emerald-50 text-emerald-600",
    rose: "bg-rose-50 text-rose-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-navy-900/[0.07] bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone] || tones.gold}`}>
          <Icon className="h-4.5 w-4.5" strokeWidth={1.8} />
        </span>
        {trend && (
          <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${trend.up ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
            {trend.up ? "↑" : "↓"} {trend.value}
          </span>
        )}
      </div>
      <p className="mt-3 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-[26px]">{value}</p>
      <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-navy-400">{label}</p>
      {hint && <p className="mt-1 text-[10.5px] text-navy-400">{hint}</p>}
    </div>
  );
}
