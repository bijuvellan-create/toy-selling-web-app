import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Filter, SlidersHorizontal, Search, Sparkles, X, ChevronDown } from "lucide-react";
import api, { getErrorMessage } from "../lib/api";
import { DEFAULT_CATEGORIES, SORT_OPTIONS } from "../lib/constants";
import PageHero from "../components/PageHero";
import ProductCard from "../components/ProductCard";
import { EmptyState, ProductSkeletonGrid } from "../components/Loaders";
import Pagination from "../components/Pagination";
import { useToast } from "../context/ToastContext";

const PRICE_RANGES = [
  { label: "Under ₹500", min: "", max: "499" },
  { label: "₹500 – ₹999", min: "500", max: "999" },
  { label: "₹1,000 – ₹1,999", min: "1000", max: "1999" },
  { label: "₹2,000 & above", min: "2000", max: "" },
];

const RATINGS = [4, 3, 2];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ total: 0, pages: 1, page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [searchDraft, setSearchDraft] = useState(params.get("search") || "");
  const [sortOpen, setSortOpen] = useState(false);

  const search = params.get("search") || "";
  const category = params.get("category") || "all";
  const sort = params.get("sort") || "newest";
  const page = Number(params.get("page") || 1);
  const minPrice = params.get("minPrice") || "";
  const maxPrice = params.get("maxPrice") || "";
  const rating = params.get("rating") || "";
  const activeCategory = categories.find((c) => c.slug === category);

  const queryString = params.toString();

  useEffect(() => {
    setSearchDraft(search);
  }, [search]);

  useEffect(() => {
    api
      .get("/categories")
      .then(({ data }) => {
        if (data.categories?.length) setCategories(data.categories);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get(`/products?${queryString}&limit=12`);
        if (cancelled) return;
        setProducts(data.products || []);
        setMeta({ total: data.total || 0, pages: data.pages || 1, page: data.page || 1 });
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, "We couldn't load the toys right now."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [queryString, refreshKey]);

  useEffect(() => {
    if (filtersOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [filtersOpen]);

  const update = (patch, { resetPage = true } = {}) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "" || value === "all") next.delete(key);
      else next.set(key, String(value));
    });
    if (resetPage) next.delete("page");
    setParams(next, { replace: true });
  };

  const clearAll = () => setParams(new URLSearchParams(), { replace: true });

  const activeFilterCount = [search, category !== "all" ? category : "", minPrice || maxPrice, rating].filter(
    Boolean
  ).length;

  const chips = useMemo(() => {
    const list = [];
    if (search) list.push({ key: "search", label: `“${search}”` });
    if (category !== "all") list.push({ key: "category", label: activeCategory?.name || category });
    if (minPrice || maxPrice) {
      const range = PRICE_RANGES.find((r) => r.min === minPrice && r.max === maxPrice);
      list.push({ key: "price", label: range?.label || `₹${minPrice || 0} – ₹${maxPrice || "any"}` });
    }
    if (rating) list.push({ key: "rating", label: `${rating}★ & up` });
    return list;
  }, [search, category, minPrice, maxPrice, rating, activeCategory]);

  const removeChip = (key) => {
    if (key === "search") update({ search: "" });
    else if (key === "category") update({ category: "" });
    else if (key === "price") update({ minPrice: "", maxPrice: "" });
    else if (key === "rating") update({ rating: "" });
  };

  const onSearchSubmit = (e) => {
    e.preventDefault();
    update({ search: searchDraft.trim() });
  };

  const FilterPanel = (
    <div className="space-y-7">
      <div>
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-navy-500">Category</h3>
          {category !== "all" && (
            <button type="button" onClick={() => update({ category: "" })} className="text-[10px] font-bold text-gold-700 hover:text-gold-600">
              Clear
            </button>
          )}
        </div>
        <div className="mt-3 space-y-1">
          <button
            type="button"
            onClick={() => update({ category: "" })}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[12.5px] font-semibold transition ${
              category === "all" ? "bg-navy-900 text-cream" : "text-navy-600 hover:bg-white"
            }`}
          >
            All toys
            <span className={`text-[10px] ${category === "all" ? "text-cream/60" : "text-navy-400"}`}>Everything</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => update({ category: cat.slug })}
              className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[12.5px] font-semibold transition ${
                category === cat.slug ? "bg-navy-900 text-cream" : "text-navy-600 hover:bg-white"
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="text-sm">{cat.icon || "🧸"}</span>
                <span className="truncate">{cat.name}</span>
              </span>
              <span className={`text-[10px] ${category === cat.slug ? "text-cream/60" : "text-navy-400"}`}>
                {cat.productCount ?? 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-navy-900/[0.07] pt-6">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-navy-500">Price</h3>
        <div className="mt-3 space-y-1.5">
          {PRICE_RANGES.map((range) => {
            const active = minPrice === range.min && maxPrice === range.max;
            return (
              <button
                key={range.label}
                type="button"
                onClick={() =>
                  active ? update({ minPrice: "", maxPrice: "" }) : update({ minPrice: range.min, maxPrice: range.max })
                }
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[12.5px] font-semibold transition ${
                  active ? "bg-gold-100 text-navy-900" : "text-navy-600 hover:bg-white"
                }`}
              >
                {range.label}
                {active && <X className="h-3.5 w-3.5" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-navy-900/[0.07] pt-6">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-navy-500">Customer rating</h3>
        <div className="mt-3 space-y-1.5">
          {RATINGS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => update({ rating: rating === String(r) ? "" : r })}
              className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[12.5px] font-semibold transition ${
                rating === String(r) ? "bg-gold-100 text-navy-900" : "text-navy-600 hover:bg-white"
              }`}
            >
              <span className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className={i < r ? "text-gold-400" : "text-navy-900/15"}>★</span>
                ))}
              </span>
              {r} & up
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-navy-900 p-4 text-cream">
        <Sparkles className="h-4.5 w-4.5 text-gold-300" />
        <p className="mt-2 font-display text-lg leading-tight">Can't find it?</p>
        <p className="mt-1 text-[11px] leading-relaxed text-cream/55">Tell us what you're looking for and our toy team will help track it down.</p>
        <Link to="/contact?tab=request" className="mt-3 inline-flex text-[11px] font-bold text-gold-300 hover:text-gold-200">
          Make a special request →
        </Link>
      </div>
    </div>
  );

  return (
    <div>
      <PageHero
        eyebrow={activeCategory ? "Category" : "The play collection"}
        title={activeCategory ? activeCategory.name.replace(/ Toys$/, "") : "Find their"}
        accent={activeCategory ? "collection." : "new favourite."}
        description={
          activeCategory?.tagline
            ? `${activeCategory.tagline}. ${activeCategory.description || "Thoughtfully selected and safety-tested for hours of happy play."}`
            : "Thoughtfully chosen, safety-tested and made to be loved. Browse the whole nest or narrow things down."
        }
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Shop", to: "/shop" }].concat(
          activeCategory ? [{ label: activeCategory.name }] : []
        )}
      >
        <form onSubmit={onSearchSubmit} className="flex max-w-xl items-center gap-2 rounded-full border border-white/15 bg-white/5 p-1.5 pl-4 backdrop-blur">
          <Search className="h-4 w-4 shrink-0 text-cream/50" />
          <input
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            placeholder="Search teddy bears, blocks, RC cars..."
            aria-label="Search toys"
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-cream placeholder:text-cream/40 focus:outline-none"
          />
          {searchDraft && (
            <button type="button" onClick={() => { setSearchDraft(""); update({ search: "" }); }} className="rounded-full p-1.5 text-cream/50 hover:text-cream" aria-label="Clear search">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button type="submit" className="btn-gold btn-sm shrink-0">Search</button>
        </form>
      </PageHero>

      <section className="section pt-10">
        <div className="container-x">
          <div className="flex flex-col gap-6 lg:flex-row lg:gap-9">
            <aside className="hidden w-[250px] shrink-0 lg:block">
              <div className="sticky top-28 rounded-3xl border border-navy-900/[0.07] bg-[#F8F2E7] p-5">{FilterPanel}</div>
            </aside>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-navy-900">
                    {loading ? "Finding toys…" : `${meta.total} ${meta.total === 1 ? "toy" : "toys"} found`}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-navy-500">
                    {search ? `Results for “${search}”` : activeCategory ? `Browsing ${activeCategory.name}` : "Every toy on our shelf, in one place"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFiltersOpen(true)}
                    className="btn-outline btn-sm py-2.5 lg:hidden"
                  >
                    <Filter className="h-3.5 w-3.5" />
                    Filters
                    {activeFilterCount > 0 && (
                      <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-400 px-1 text-[9px] font-bold text-navy-950">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setSortOpen((v) => !v)}
                      onBlur={() => window.setTimeout(() => setSortOpen(false), 120)}
                      className="flex h-10 items-center gap-2 rounded-full border border-navy-900/15 bg-white px-4 text-[11.5px] font-bold text-navy-700 transition hover:border-navy-900/30"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{SORT_OPTIONS.find((o) => o.value === sort)?.label || "Sort"}</span>
                      <span className="sm:hidden">Sort</span>
                      <ChevronDown className="h-3 w-3 text-navy-400" />
                    </button>
                    {sortOpen && (
                      <div className="absolute right-0 top-12 z-30 w-52 animate-fadeUp overflow-hidden rounded-2xl border border-navy-900/10 bg-white p-1.5 shadow-lift">
                        {SORT_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              update({ sort: opt.value });
                              setSortOpen(false);
                            }}
                            className={`block w-full rounded-xl px-3 py-2 text-left text-[12px] font-semibold transition ${
                              sort === opt.value ? "bg-navy-900 text-cream" : "text-navy-600 hover:bg-sand"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {chips.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {chips.map((chip) => (
                    <span key={chip.key} className="inline-flex items-center gap-1.5 rounded-full border border-navy-900/10 bg-white px-3 py-1.5 text-[11px] font-semibold text-navy-600">
                      {chip.label}
                      <button type="button" onClick={() => removeChip(chip.key)} aria-label={`Remove ${chip.label} filter`} className="text-navy-400 hover:text-rose-500">
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  <button type="button" onClick={clearAll} className="text-[11px] font-bold text-gold-700 hover:text-gold-600">
                    Clear all
                  </button>
                </div>
              )}

              <div className="mt-5">
                {loading ? (
                  <ProductSkeletonGrid count={6} />
                ) : error ? (
                  <EmptyState
                    title="The shelf is having a moment"
                    description={error}
                    actionLabel="Try again"
                    actionTo="/shop"
                  >
                    <button
                      type="button"
                      onClick={() => setRefreshKey((k) => k + 1)}
                      className="btn-gold btn-sm mt-5"
                    >
                      Reload toys
                    </button>
                  </EmptyState>
                ) : products.length === 0 ? (
                  <EmptyState
                    title="No toys match that yet"
                    description="Try a different search, loosen the filters, or ask us to track down something special."
                    actionLabel="Clear filters"
                    actionTo="/shop"
                  >
                    <button type="button" onClick={clearAll} className="btn-navy btn-sm mt-5">Reset the shelf</button>
                  </EmptyState>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-3.5 sm:gap-5 xl:grid-cols-3">
                      {products.map((product) => (
                        <ProductCard key={product._id} product={product} />
                      ))}
                    </div>
                    <Pagination
                      page={meta.page}
                      pages={meta.pages}
                      onChange={(next) => {
                        update({ page: next }, { resetPage: false });
                        window.scrollTo({ top: 200, behavior: "smooth" });
                      }}
                      className="mt-10"
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {filtersOpen && (
        <div className="fixed inset-0 z-[85] lg:hidden">
          <button type="button" className="absolute inset-0 bg-navy-950/55 backdrop-blur-sm" onClick={() => setFiltersOpen(false)} aria-label="Close filters" />
          <div className="absolute bottom-0 left-0 right-0 max-h-[88vh] overflow-y-auto rounded-t-[28px] bg-cream p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="font-display text-2xl text-navy-900">Filters</p>
                <p className="text-[11px] text-navy-500">{meta.total} toys on the shelf</p>
              </div>
              <button type="button" onClick={() => setFiltersOpen(false)} className="rounded-full bg-white p-2 text-navy-500 shadow-sm" aria-label="Close filters">
                <X className="h-4 w-4" />
              </button>
            </div>
            {FilterPanel}
            <div className="sticky bottom-0 -mx-5 mt-7 flex gap-2 border-t border-navy-900/10 bg-cream px-5 pb-1 pt-4">
              <button type="button" onClick={clearAll} className="btn-outline flex-1">Clear</button>
              <button type="button" onClick={() => setFiltersOpen(false)} className="btn-gold flex-1">
                Show {meta.total} toys
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
