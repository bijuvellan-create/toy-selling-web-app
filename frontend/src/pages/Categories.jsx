import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Sparkles } from "lucide-react";
import api from "../lib/api";
import { DEFAULT_CATEGORIES } from "../lib/constants";
import PageHero from "../components/PageHero";
import { SkeletonLine } from "../components/Loaders";

export default function Categories() {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/categories")
      .then(({ data }) => {
        if (!cancelled && data.categories?.length) setCategories(data.categories);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <PageHero
        eyebrow="Shop by category"
        title="A little something"
        accent="for every age."
        description="Eight carefully curated worlds of play. Whether they're learning to stack, racing to the finish or cuddling up at bedtime, there's a corner of the nest for them."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Categories" }]}
      >
        <Link to="/shop" className="btn-gold">
          Browse all toys <ArrowUpRight className="h-4 w-4" />
        </Link>
      </PageHero>

      <section className="section">
        <div className="container-x">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="rounded-3xl bg-white p-3">
                  <div className="skeleton aspect-[4/3] rounded-2xl" />
                  <div className="mt-4 space-y-2 px-1 pb-2">
                    <SkeletonLine className="h-4 w-2/3" />
                    <SkeletonLine className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category, index) => (
                <Link
                  key={category.slug}
                  to={`/shop?category=${category.slug}`}
                  className={`group relative flex flex-col overflow-hidden rounded-[28px] border border-navy-900/[0.06] bg-white transition-all duration-500 hover:-translate-y-1 hover:shadow-lift ${
                    index === 0 ? "sm:col-span-2 sm:flex-row" : ""
                  }`}
                >
                  <div
                    className={`relative overflow-hidden bg-sand ${index === 0 ? "sm:w-1/2" : ""} aspect-[4/3]`}
                    style={{ backgroundColor: category.color || "#F2E9DA" }}
                  >
                    <img
                      src={category.image || "/images/placeholder.svg"}
                      alt={category.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-[900ms] group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src = "/images/placeholder.svg";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-navy-950/5 to-transparent" />
                    <span className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-base shadow-sm backdrop-blur">
                      {category.icon || "🧸"}
                    </span>
                    <span className="absolute bottom-4 left-4 rounded-full bg-white/15 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-cream backdrop-blur">
                      {category.productCount ?? 0} {category.productCount === 1 ? "toy" : "toys"}
                    </span>
                  </div>

                  <div className={`flex flex-1 flex-col p-5 ${index === 0 ? "sm:justify-center sm:p-8" : ""}`}>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-600">
                      {category.tagline || "Explore the collection"}
                    </p>
                    <h2 className={`mt-1.5 text-balance font-display leading-tight text-navy-900 ${index === 0 ? "text-3xl sm:text-4xl" : "text-xl"}`}>
                      {category.name}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-navy-500">
                      {category.description || "Thoughtfully selected toys, tested for safety and made for happy play."}
                    </p>
                    <span className="mt-4 flex items-center gap-2 text-[11.5px] font-bold text-navy-900">
                      Shop the collection
                      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-navy-900/15 transition group-hover:border-gold-400 group-hover:bg-gold-400">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="pb-16 md:pb-24">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[32px] bg-navy-900 px-6 py-10 text-cream sm:px-10 lg:px-14">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gold-400/10 blur-3xl" />
            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-lg">
                <p className="eyebrow text-gold-300"><Sparkles className="mr-2 inline h-3.5 w-3.5" />Can't decide?</p>
                <h2 className="mt-3 text-3xl font-light leading-tight text-cream sm:text-4xl">
                  Tell us about your little one. <em className="italic text-gold-300">We'll do the rest.</em>
                </h2>
                <p className="mt-3 text-[13px] leading-relaxed text-cream/60">
                  Share their age, interests and your budget - our toy experts will put together a thoughtful shortlist or track down something special.
                </p>
              </div>
              <Link to="/contact?tab=request" className="btn-gold shrink-0">
                Make a special request
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
