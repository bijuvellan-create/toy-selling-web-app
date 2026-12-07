import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  HeartHandshake,
  Leaf,
  Play,
  Quote,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import api from "../lib/api";
import { DEFAULT_CATEGORIES, TESTIMONIALS } from "../lib/constants";
import { compactNumber } from "../lib/format";
import ProductCard from "../components/ProductCard";
import SectionHeading from "../components/SectionHeading";
import Newsletter from "../components/Newsletter";
import { ProductSkeletonGrid } from "../components/Loaders";

const TRUST_ITEMS = [
  { icon: ShieldCheck, title: "Safe & non-toxic", text: "Tested for little ones" },
  { icon: Truck, title: "Free shipping", text: "On orders over ₹999" },
  { icon: HeartHandshake, title: "Loved by kids", text: "Play-tested favourites" },
  { icon: RotateCcw, title: "Easy returns", text: "7 days, no fuss" },
];

const FILTER_TABS = [
  { key: "all", label: "All toys" },
  { key: "new", label: "New arrivals" },
  { key: "best", label: "Best sellers" },
  { key: "budget", label: "Under ₹999" },
];

function CategoryTile({ category, index }) {
  return (
    <Link
      to={`/shop?category=${category.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-[24px] border border-navy-900/[0.06] bg-white transition-all duration-500 hover:-translate-y-1 hover:shadow-lift"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden" style={{ backgroundColor: category.color || "#F2E9DA" }}>
        <img
          src={category.image || "/images/placeholder.svg"}
          alt={category.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-[900ms] group-hover:scale-110"
          onError={(e) => {
            e.currentTarget.src = "/images/placeholder.svg";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/55 via-transparent to-transparent" />
        <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-sm shadow-sm backdrop-blur">
          {category.icon || "🧸"}
        </span>
        <div className="absolute inset-x-3 bottom-3 text-cream">
          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-cream/70">{category.productCount ?? ""} {category.productCount === 1 ? "toy" : category.productCount ? "toys" : ""}</p>
          <div className="mt-0.5 flex items-end justify-between gap-2">
            <h3 className="text-[17px] font-semibold leading-tight text-cream">{category.name}</h3>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/15 text-cream backdrop-blur transition group-hover:bg-gold-400 group-hover:text-navy-950">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 px-3.5 py-3">
        <p className="text-[11px] font-medium text-navy-500">{category.tagline || "Explore the collection"}</p>
        <span className="text-[10px] font-bold uppercase tracking-wider text-gold-600 opacity-0 transition group-hover:opacity-100">Shop</span>
      </div>
    </Link>
  );
}

function TestimonialCard({ item, index }) {
  return (
    <figure
      className="relative flex h-full flex-col rounded-3xl border border-navy-900/[0.06] bg-white p-6 shadow-[0_2px_10px_rgba(10,23,40,0.03)] transition hover:-translate-y-1 hover:shadow-card sm:p-7"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <Quote className="h-7 w-7 text-gold-300" strokeWidth={1.4} />
      <blockquote className="mt-4 flex-1 text-[14px] leading-relaxed text-navy-600">"{item.quote}"</blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-navy-900/[0.07] pt-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sand font-display text-sm font-semibold text-navy-800">
          {item.name.charAt(0)}
        </span>
        <div className="min-w-0">
          <p className="text-[12.5px] font-bold text-navy-900">{item.name}</p>
          <p className="truncate text-[10.5px] text-navy-400">{item.role} · {item.city}</p>
        </div>
        <span className="ml-auto flex items-center gap-0.5">
          {Array.from({ length: item.rating }).map((_, i) => (
            <Star key={i} className="h-3 w-3 fill-gold-400 text-gold-400" />
          ))}
        </span>
      </figcaption>
    </figure>
  );
}

export default function Home() {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [featured, setFeatured] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const [cats, feat, best] = await Promise.allSettled([
        api.get("/categories"),
        api.get("/products?featured=true&limit=8"),
        api.get("/products?bestSeller=true&limit=4"),
      ]);
      if (cancelled) return;
      if (cats.status === "fulfilled" && cats.value.data.categories?.length) setCategories(cats.value.data.categories);
      if (feat.status === "fulfilled") setFeatured(feat.value.data.products || []);
      if (best.status === "fulfilled") setBestsellers(best.value.data.products || []);
      setLoading(false);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredFeatured = useMemo(() => {
    if (activeTab === "new") return featured.filter((p) => Date.now() - new Date(p.createdAt).getTime() < 45 * 24 * 60 * 60 * 1000);
    if (activeTab === "best") return featured.filter((p) => p.isBestSeller);
    if (activeTab === "budget") return featured.filter((p) => (p.finalPrice || p.price) < 999);
    return featured;
  }, [featured, activeTab]);

  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section className="relative bg-navy-950 text-cream">
        <div className="absolute inset-0">
          <img
            src="/images/hero.jpg"
            alt="A teddy bear surrounded by wooden toys in a warmly lit nursery"
            className="h-full w-full object-cover object-[68%_center] opacity-95"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/90 to-navy-950/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/40" />
        </div>

        <div className="container-x relative">
          <div className="grid min-h-[600px] items-center gap-10 py-14 lg:min-h-[660px] lg:grid-cols-[1.08fr_0.92fr] lg:py-20">
            <div className="max-w-xl">
              <p className="eyebrow animate-fadeUp text-gold-300">
                <span className="mr-2 inline-block h-px w-7 bg-gold-400/60 align-middle" />
                More than just toys
              </p>
              <h1 className="mt-5 animate-fadeUp animate-delay-1 text-balance text-[clamp(3.1rem,7.2vw,5.9rem)] font-light leading-[0.92] tracking-[-0.04em] text-cream">
                Small Toys.
                <br />
                <em className="font-normal italic text-gold-400">Big Dreams.</em>
              </h1>
              <p className="mt-6 max-w-md animate-fadeUp animate-delay-2 text-[14px] leading-relaxed text-cream/65 sm:text-[15px]">
                Discover a world of imagination, joy and learning with premium toys for every age. Thoughtfully chosen,
                safety-tested and made to be loved.
              </p>

              <div className="mt-8 flex animate-fadeUp animate-delay-3 flex-wrap items-center gap-3">
                <Link to="/shop" className="btn-gold btn-lg group">
                  Shop now
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </Link>
                <Link to="/categories" className="btn-outline-light btn-lg">
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Explore categories
                </Link>
              </div>

              <div className="mt-10 flex animate-fadeUp animate-delay-4 items-center gap-5">
                <div className="flex -space-x-2.5">
                  {["A", "D", "K", "M"].map((letter, i) => (
                    <span
                      key={letter}
                      className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-navy-950 text-[11px] font-extrabold text-navy-950"
                      style={{ backgroundColor: ["#E9B44C", "#DCEAF2", "#F3E7D7", "#C9D8C5"][i] }}
                    >
                      {letter}
                    </span>
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                    ))}
                    <span className="ml-1 text-[11px] font-bold text-cream">4.9/5</span>
                  </div>
                  <p className="mt-0.5 text-[10.5px] text-cream/50">Loved by 12,000+ families across India</p>
                </div>
              </div>
            </div>

            <div className="relative hidden h-full min-h-[420px] lg:block">
              <p className="absolute right-2 top-2 -rotate-6 font-script text-[38px] leading-none text-cream/80">
                Play. Learn. Grow.
              </p>
              <div className="absolute bottom-6 right-2 w-[230px] animate-float rounded-3xl border border-white/15 bg-white/10 p-4 shadow-lift backdrop-blur-md">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-400 text-navy-950">
                    <BadgeCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[11.5px] font-bold text-cream">Safe & non-toxic</p>
                    <p className="text-[9.5px] text-cream/55">Certified for tiny hands</p>
                  </div>
                </div>
              </div>
              <div className="absolute right-20 top-24 w-[190px] animate-drift rounded-2xl border border-white/15 bg-navy-900/70 p-4 backdrop-blur-md">
                <p className="font-display text-2xl italic text-gold-300">12k+</p>
                <p className="mt-1 text-[10px] leading-snug text-cream/60">happy little humans & their grown-ups</p>
              </div>
            </div>
          </div>

          <div className="relative grid gap-4 border-t border-white/10 py-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {TRUST_ITEMS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-center gap-3 py-1">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cream/15 bg-white/5 text-gold-300">
                  <Icon className="h-4.5 w-4.5" strokeWidth={1.5} />
                </span>
                <div>
                  <p className="text-[12px] font-bold text-cream/90">{title}</p>
                  <p className="text-[10.5px] text-cream/45">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section id="categories" className="section bg-cream">
        <div className="container-x">
          <SectionHeading
            eyebrow="Shop by category"
            title="Find the"
            accent="perfect toy."
            description="From first cuddles to first contraptions - a little something for every stage, mood and big imagination."
            actionLabel="View all categories"
            actionTo="/categories"
          />

          <div className="mt-9 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
            {categories.slice(0, 8).map((category, index) => (
              <CategoryTile key={category.slug} category={category} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="section relative bg-[#F3EADD]">
        <div className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgba(10,23,40,0.09)_0.6px,transparent_0.6px)] [background-size:16px_16px]" />
        <div className="container-x relative">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow="Featured products"
              title="Our top"
              accent="picks."
              description="Handpicked favourites loved by kids and parents alike - the ones that get played with again and again."
            />
            <div className="hide-scrollbar flex gap-1.5 overflow-x-auto rounded-full border border-navy-900/[0.08] bg-white/70 p-1.5 backdrop-blur">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`shrink-0 rounded-full px-3.5 py-2 text-[11px] font-bold transition ${
                    activeTab === tab.key ? "bg-navy-900 text-cream shadow-sm" : "text-navy-600 hover:bg-navy-900/5"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8">
            {loading ? (
              <ProductSkeletonGrid count={4} />
            ) : filteredFeatured.length > 0 ? (
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
                {filteredFeatured.slice(0, 8).map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-navy-900/15 bg-white/50 px-6 py-14 text-center">
                <p className="font-display text-2xl text-navy-900">A fresh shelf is coming</p>
                <p className="mt-2 text-sm text-navy-500">We're curating new favourites for this collection.</p>
                <Link to="/shop" className="btn-navy btn-sm mt-5">Browse all toys</Link>
              </div>
            )}
          </div>

          <div className="mt-9 flex justify-center">
            <Link to="/shop" className="btn-outline group bg-white/60">
              View all products
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* PROMO BANNER */}
      <section className="bg-cream py-10 md:py-14">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[32px] bg-navy-950 text-cream sm:rounded-[40px]">
            <div className="absolute inset-0">
              <img
                src="/images/playroom.jpg"
                alt="A child playing with wooden toys in a warm playroom"
                className="h-full w-full object-cover object-center opacity-70"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/85 to-navy-950/20" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent" />
            </div>

            <div className="relative grid min-h-[420px] items-center gap-8 p-7 sm:p-12 lg:grid-cols-[1.15fr_0.85fr] lg:p-16">
              <div className="max-w-xl">
                <p className="eyebrow text-gold-300">The PlayNest promise</p>
                <h2 className="mt-4 text-balance text-4xl font-light leading-[1.02] text-cream sm:text-5xl lg:text-[56px]">
                  Play today,
                  <br />
                  <em className="italic text-gold-400">a brighter tomorrow.</em>
                </h2>
                <p className="mt-5 max-w-md text-[13.5px] leading-relaxed text-cream/60">
                  Because every child deserves toys that inspire, educate and bring endless happiness. We choose
                  materials, makers and ideas that are kinder to little people and the planet.
                </p>
                <Link to="/about" className="btn-gold mt-7 group">
                  Explore our collection
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="hidden justify-end lg:flex">
                <div className="flex h-40 w-40 flex-col items-center justify-center rounded-full border border-gold-400/30 bg-navy-950/50 p-6 text-center backdrop-blur-md">
                  <Sparkles className="h-5 w-5 text-gold-400" />
                  <p className="mt-2 font-display text-[15px] leading-tight text-cream">Toys for a kinder, brighter future</p>
                  <span className="mt-2 text-[8px] font-bold uppercase tracking-[0.18em] text-gold-300">Since 2019</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="section pt-4 md:pt-8">
        <div className="container-x">
          <SectionHeading
            eyebrow="Best sellers"
            title="Loved by little"
            accent="hands."
            description="The toys that keep coming back to the top of the wishlist."
            actionLabel="Shop best sellers"
            actionTo="/shop?sort=popular"
          />
          {loading ? (
            <div className="mt-8">
              <ProductSkeletonGrid count={4} />
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
              {bestsellers.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="stories" className="section border-y border-navy-900/[0.06] bg-sand">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-gold-600">Little words, big joy</p>
            <h2 className="mt-3 text-balance text-3xl text-navy-900 sm:text-4xl lg:text-[44px]">
              Stories from the <em className="font-light italic text-gold-500">nest.</em>
            </h2>
            <div className="mt-4 flex items-center justify-center gap-2 text-[11px] font-semibold text-navy-500">
              <span className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                ))}
              </span>
              4.9 average from 1,280+ verified reviews
            </div>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {TESTIMONIALS.map((item, index) => (
              <TestimonialCard key={item.name} item={item} index={index} />
            ))}
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3 rounded-3xl border border-navy-900/[0.07] bg-cream/60 p-5 sm:grid-cols-4 sm:p-6">
            {[
              { value: "12K+", label: "Happy families" },
              { value: "25K+", label: "Toys delivered" },
              { value: "4.9/5", label: "Average rating" },
              { value: "100%", label: "Safety tested" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-display text-3xl font-light text-navy-900">{stat.value}</p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.15em] text-navy-400">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section id="faq" className="section">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="eyebrow text-gold-600">Why PlayNest</p>
              <h2 className="mt-3 text-balance text-3xl leading-tight text-navy-900 sm:text-4xl lg:text-[44px]">
                Fewer, better toys.
                <br />
                <em className="font-light italic text-gold-500">More meaningful play.</em>
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-navy-500">
                We're a small team of parents, designers and play nerds. Every toy on PlayNest passes a simple test:
                would we happily give it to our own children? If not, it doesn't make the shelf.
              </p>
              <Link to="/about" className="link-arrow mt-6">
                Read our story
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-navy-900/15 transition group-hover:translate-x-0.5">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { icon: ShieldCheck, title: "Safety first, always", text: "Non-toxic finishes, secure fittings and rigorous checks." },
                { icon: Leaf, title: "Kinder materials", text: "FSC wood, recycled fibres and plastic-light packaging." },
                { icon: HeartHandshake, title: "Small-batch makers", text: "Partnering with independent toy makers we trust." },
                { icon: BadgeCheck, title: "Honest choices", text: "No gimmicks, no fads - just toys worth keeping." },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-3xl border border-navy-900/[0.07] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-card">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sand text-gold-700">
                    <Icon className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <h3 className="mt-3.5 text-[15px] font-semibold text-navy-900">{title}</h3>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-navy-500">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="pb-16 md:pb-24">
        <div className="container-x">
          <Newsletter />
        </div>
      </section>
    </div>
  );
}
