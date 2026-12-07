import { Link } from "react-router-dom";
import { ArrowUpRight, Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import Logo from "./Logo";
import Newsletter from "./Newsletter";
import { DEFAULT_CATEGORIES } from "../lib/constants";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-navy-950 text-cream">
      <div className="surface-grain absolute inset-0 opacity-[0.18]" />
      <div className="absolute -right-32 top-0 h-96 w-96 rounded-full bg-gold-400/[0.06] blur-3xl" />

      <div className="container-x relative">
        <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1.1fr] lg:gap-12 lg:py-20">
          <div>
            <Logo light />
            <p className="mt-5 max-w-xs text-[13px] leading-relaxed text-cream/55">
              Thoughtfully chosen toys for curious little minds. We believe in fewer, better things and the kind of play
              that grows with a child.
            </p>
            <div className="mt-6 flex items-center gap-2">
              {[
                { icon: Instagram, label: "Instagram" },
                { icon: Facebook, label: "Facebook" },
                { icon: Youtube, label: "YouTube" },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/15 text-cream/65 transition hover:border-gold-400/50 hover:bg-gold-400/10 hover:text-gold-300"
                >
                  <Icon className="h-4 w-4" strokeWidth={1.7} />
                </a>
              ))}
              <a
                href="mailto:hello@playnest.in"
                aria-label="Email PlayNest"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/15 text-cream/65 transition hover:border-gold-400/50 hover:bg-gold-400/10 hover:text-gold-300"
              >
                <Mail className="h-4 w-4" strokeWidth={1.7} />
              </a>
            </div>
            <div className="mt-7">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold-300/80">Join the nest</p>
              <Newsletter compact />
            </div>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-cream/45">Shop</h4>
            <ul className="mt-4 space-y-2.5 text-[13px] text-cream/65">
              <li><Link to="/shop" className="transition hover:text-gold-300">All toys</Link></li>
              {DEFAULT_CATEGORIES.slice(0, 5).map((c) => (
                <li key={c.slug}>
                  <Link to={`/shop?category=${c.slug}`} className="transition hover:text-gold-300">{c.name}</Link>
                </li>
              ))}
              <li><Link to="/shop?sort=newest" className="transition hover:text-gold-300">New arrivals</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-cream/45">Help</h4>
            <ul className="mt-4 space-y-2.5 text-[13px] text-cream/65">
              <li><Link to="/contact" className="transition hover:text-gold-300">Contact us</Link></li>
              <li><Link to="/contact?tab=request" className="transition hover:text-gold-300">Special requests</Link></li>
              <li><Link to="/account?tab=orders" className="transition hover:text-gold-300">Track an order</Link></li>
              <li><Link to="/about" className="transition hover:text-gold-300">Our story</Link></li>
              <li><a href="/#faq" className="transition hover:text-gold-300">FAQs</a></li>
              <li><a href="mailto:hello@playnest.in" className="transition hover:text-gold-300">hello@playnest.in</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-cream/45">Visit the nest</h4>
            <ul className="mt-4 space-y-3.5 text-[13px] leading-relaxed text-cream/65">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" strokeWidth={1.7} />
                <span>12, Toy Lane, Koramangala<br />Bengaluru, Karnataka 560034</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold-400" strokeWidth={1.7} />
                <a href="tel:+919876543210" className="transition hover:text-gold-300">+91 98765 43210</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-400" strokeWidth={1.7} />
                <a href="mailto:hello@playnest.in" className="transition hover:text-gold-300">hello@playnest.in</a>
              </li>
            </ul>
            <p className="mt-4 text-[11px] text-cream/35">Mon – Sat · 10am to 6pm IST</p>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-cream/10 py-6 text-[11px] text-cream/40 md:flex-row md:items-center md:justify-between">
          <p>© {year} PlayNest. All rights reserved. Made with care in India.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/about" className="hover:text-cream/70">Privacy</Link>
            <Link to="/about" className="hover:text-cream/70">Terms</Link>
            <Link to="/about" className="hover:text-cream/70">Shipping & returns</Link>
            <span className="hidden h-3 w-px bg-cream/15 md:block" />
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-cream/45">
              <span className="rounded border border-cream/15 px-1.5 py-1">UPI</span>
              <span className="rounded border border-cream/15 px-1.5 py-1">Visa</span>
              <span className="rounded border border-cream/15 px-1.5 py-1">MC</span>
              <span className="rounded border border-cream/15 px-1.5 py-1">Razorpay</span>
              <span className="rounded border border-cream/15 px-1.5 py-1">COD</span>
            </div>
          </div>
        </div>

        <div className="pointer-events-none relative -mb-6 select-none overflow-hidden pt-2">
          <p className="whitespace-nowrap text-center font-display text-[15vw] font-light italic leading-[0.72] text-cream/[0.035] lg:text-[190px]">
            Play. Learn. Grow.
          </p>
        </div>
      </div>

      <Link
        to="/contact"
        className="group absolute right-5 top-5 hidden items-center gap-2 rounded-full border border-cream/15 px-4 py-2 text-[11px] font-bold text-cream/60 transition hover:border-gold-400/40 hover:text-gold-300 lg:flex"
      >
        Say hello <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </Link>
    </footer>
  );
}
