import { Link } from "react-router-dom";
import { ArrowLeft, BadgeCheck, Quote, ShieldCheck, Sparkles } from "lucide-react";
import Logo from "./Logo";

export default function AuthShell({ image = "/images/playroom.jpg", eyebrow, title, accent, description, children, footer }) {
  return (
    <div className="grid min-h-[calc(100vh-36px)] bg-cream lg:grid-cols-[0.95fr_1.05fr]">
      <aside className="relative hidden overflow-hidden bg-navy-950 lg:block">
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-65"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/75 to-navy-950/35" />
        <div className="surface-grain absolute inset-0 opacity-20" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <Logo light />
          <div className="max-w-md">
            <Quote className="h-8 w-8 text-gold-400/80" strokeWidth={1.3} />
            <p className="mt-5 font-display text-[26px] font-light leading-[1.35] text-cream xl:text-[30px]">
              “The toys arrived beautifully wrapped and my daughter has not put her teddy down since. It feels like a
              little shop full of <em className="italic text-gold-300">really good choices.</em>”
            </p>
            <div className="mt-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-400 font-display text-sm font-semibold text-navy-950">A</span>
              <div>
                <p className="text-[12px] font-bold text-cream">Ananya S.</p>
                <p className="text-[10px] text-cream/45">Mum of a 3-year-old · Bengaluru</p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[10px] font-semibold text-cream/45">
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-gold-400" /> Safe & tested</span>
            <span className="flex items-center gap-1.5"><BadgeCheck className="h-3.5 w-3.5 text-gold-400" /> Thoughtfully chosen</span>
            <span className="flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5 text-gold-400" /> 12,000+ families</span>
          </div>
        </div>
      </aside>

      <main className="flex flex-col">
        <div className="flex items-center justify-between px-5 py-5 sm:px-10">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link to="/" className="ml-auto inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-navy-500 transition hover:text-navy-900">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to the shop
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-10">
          <div className="w-full max-w-[420px]">
            {eyebrow && <p className="eyebrow text-gold-600">{eyebrow}</p>}
            <h1 className="mt-3 text-balance text-3xl font-light leading-tight text-navy-900 sm:text-[40px]">
              {title} {accent && <em className="italic text-gold-500">{accent}</em>}
            </h1>
            {description && <p className="mt-3 text-[13px] leading-relaxed text-navy-500">{description}</p>}
            <div className="mt-7">{children}</div>
            {footer && <div className="mt-6 text-center text-[12px] text-navy-500">{footer}</div>}
          </div>
        </div>
      </main>
    </div>
  );
}
