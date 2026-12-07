import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  Heart,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useToast } from "../context/ToastContext";
import { DEFAULT_CATEGORIES } from "../lib/constants";
import api from "../lib/api";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "Categories", to: "/categories" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const { user, isAdmin, logout } = useAuth();
  const { count, openDrawer } = useCart();
  const { count: wishlistCount } = useWishlist();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const searchRef = useRef(null);

  const isHome = location.pathname === "/";
  const dark = isHome && !scrolled;
  const iconBtn = `relative flex h-10 w-10 items-center justify-center rounded-full transition ${
    dark ? "text-cream hover:bg-white/10" : "text-navy-700 hover:bg-navy-900/5"
  }`;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
    setSearchOpen(false);
    setCategoriesOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    api
      .get("/categories")
      .then(({ data }) => {
        if (data.categories?.length) setCategories(data.categories);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const lock = mobileOpen || searchOpen;
    document.body.style.overflow = lock ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen, searchOpen]);

  useEffect(() => {
    if (searchOpen) window.setTimeout(() => searchRef.current?.focus(), 60);
  }, [searchOpen]);

  useEffect(() => {
    const onClick = (e) => {
      if (!e.target.closest("[data-account-menu]")) setAccountOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const submitSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  };

  const handleLogout = () => {
    logout();
    toast.info("You've been signed out. See you soon!");
    navigate("/");
  };

  return (
    <>
      {/* Announcement strip */}
      <div className="relative z-[55] bg-navy-950 text-cream">
        <div className="container-x flex h-9 items-center justify-between text-[10.5px] font-medium tracking-wide">
          <p className="flex items-center gap-2 text-cream/70">
            <Sparkles className="h-3 w-3 text-gold-400" />
            <span className="hidden sm:inline">Free shipping on orders over ₹999</span>
            <span className="sm:hidden">Free shipping over ₹999</span>
          </p>
          <p className="hidden items-center gap-5 text-cream/55 md:flex">
            <span>Thoughtfully chosen toys</span>
            <span className="h-1 w-1 rounded-full bg-gold-400/70" />
            <span>Easy 7-day returns</span>
          </p>
          <p className="text-gold-300">Play · Learn · Grow</p>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          dark
            ? "border-b border-white/[0.07] bg-navy-950/95 text-cream backdrop-blur-xl"
            : "border-b border-navy-900/[0.07] bg-cream/95 text-ink shadow-[0_4px_30px_-20px_rgba(10,23,40,0.4)] backdrop-blur-xl"
        }`}
      >
        <div className="container-x flex h-[70px] items-center justify-between gap-4 lg:h-[78px]">
          <Logo light={dark} compact={scrolled} />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) =>
              link.to === "/categories" ? (
                <div
                  key={link.to}
                  className="relative"
                  onMouseEnter={() => setCategoriesOpen(true)}
                  onMouseLeave={() => setCategoriesOpen(false)}
                >
                  <NavLink
                    to={link.to}
                    className={({ isActive }) =>
                      `flex items-center gap-1 rounded-full px-3.5 py-2 text-[13px] font-semibold transition ${
                        isActive
                          ? "text-gold-500"
                          : dark
                            ? "text-cream/75 hover:text-cream"
                            : "text-navy-600 hover:text-navy-900"
                      }`
                    }
                  >
                    {link.label}
                    <ChevronDown className="h-3 w-3 opacity-60" />
                  </NavLink>
                  {categoriesOpen && (
                    <div className="absolute left-1/2 top-full w-[440px] -translate-x-1/2 pt-3">
                      <div className="grid grid-cols-2 gap-1 rounded-3xl border border-navy-900/10 bg-white p-3 text-ink shadow-lift">
                        {categories.slice(0, 8).map((cat) => (
                          <Link
                            key={cat.slug}
                            to={`/shop?category=${cat.slug}`}
                            className="flex items-center gap-3 rounded-2xl px-3 py-2.5 transition hover:bg-sand"
                          >
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream text-lg">
                              {cat.icon || "🧸"}
                            </span>
                            <span>
                              <span className="block text-[12.5px] font-bold text-navy-800">{cat.name}</span>
                              <span className="block text-[10.5px] text-navy-400">{cat.tagline || "Explore"}</span>
                            </span>
                          </Link>
                        ))}
                        <Link
                          to="/categories"
                          className="col-span-2 mt-1 flex items-center justify-center gap-2 rounded-2xl bg-navy-900 px-3 py-2.5 text-xs font-bold text-cream transition hover:bg-navy-800"
                        >
                          View all categories <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `relative rounded-full px-3.5 py-2 text-[13px] font-semibold transition ${
                      isActive
                        ? "text-gold-500"
                        : dark
                          ? "text-cream/75 hover:text-cream"
                          : "text-navy-600 hover:text-navy-900"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {link.label}
                      {isActive && <span className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold-400" />}
                    </>
                  )}
                </NavLink>
              )
            )}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <button type="button" className={iconBtn} onClick={() => setSearchOpen(true)} aria-label="Search toys">
              <Search className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </button>

            <Link to="/wishlist" className={`${iconBtn} hidden sm:flex`} aria-label="Wishlist">
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.8} />
              {wishlistCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-400 px-1 text-[9px] font-bold text-navy-950">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <div className="relative hidden lg:block" data-account-menu>
              <button
                type="button"
                className={iconBtn}
                onClick={() => setAccountOpen((v) => !v)}
                aria-label="Account menu"
                aria-expanded={accountOpen}
              >
                {user ? (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-400 text-[11px] font-extrabold text-navy-950 ring-2 ring-gold-400/30">
                    {user.name?.charAt(0)?.toUpperCase()}
                  </span>
                ) : (
                  <User className="h-[18px] w-[18px]" strokeWidth={1.8} />
                )}
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-12 w-64 animate-fadeUp overflow-hidden rounded-2xl border border-navy-900/10 bg-white text-ink shadow-lift">
                  {user ? (
                    <>
                      <div className="border-b border-navy-900/[0.07] bg-cream px-4 py-3.5">
                        <p className="text-sm font-bold text-navy-900">{user.name}</p>
                        <p className="truncate text-[11px] text-navy-500">{user.email}</p>
                      </div>
                      <div className="p-1.5">
                        <Link to="/account" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-navy-700 hover:bg-sand">
                          <User className="h-4 w-4 text-navy-400" /> My account
                        </Link>
                        <Link to="/account?tab=orders" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-navy-700 hover:bg-sand">
                          <Package className="h-4 w-4 text-navy-400" /> My orders
                        </Link>
                        <Link to="/account?tab=addresses" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-navy-700 hover:bg-sand">
                          <Settings className="h-4 w-4 text-navy-400" /> Addresses
                        </Link>
                        {isAdmin && (
                          <Link to="/admin" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-gold-700 hover:bg-gold-50">
                            <LayoutDashboard className="h-4 w-4" /> Admin dashboard
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          <LogOut className="h-4 w-4" /> Sign out
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="p-4">
                      <p className="font-display text-lg text-navy-900">Welcome to PlayNest</p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-navy-500">Sign in to save favourites, track orders and check out faster.</p>
                      <Link to="/login" className="btn-navy mt-3 w-full py-2.5 text-xs">Sign in</Link>
                      <Link to="/register" className="mt-2 block text-center text-[11.5px] font-bold text-gold-700 hover:text-gold-600">
                        New here? Create an account
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button type="button" className={iconBtn} onClick={openDrawer} aria-label={`Cart with ${count} items`}>
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.8} />
              {count > 0 && (
                <span className="absolute right-0 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-400 px-1 text-[9px] font-extrabold text-navy-950">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </button>

            <button
              type="button"
              className={`${iconBtn} lg:hidden`}
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </header>

      {/* Search overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-[80]">
          <button type="button" className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={() => setSearchOpen(false)} aria-label="Close search" />
          <div className="relative mx-auto mt-24 w-[92%] max-w-2xl animate-fadeUp rounded-3xl bg-white p-5 shadow-lift sm:p-7">
            <div className="flex items-center justify-between">
              <p className="eyebrow text-gold-600">Find a toy</p>
              <button type="button" onClick={() => setSearchOpen(false)} className="rounded-full p-2 text-navy-400 hover:bg-navy-900/5 hover:text-navy-800" aria-label="Close search">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={submitSearch} className="mt-3 flex items-center gap-2 rounded-2xl border border-navy-900/15 bg-cream px-4 py-1">
              <Search className="h-5 w-5 text-navy-400" />
              <input
                ref={searchRef}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search teddy bears, blocks, RC cars..."
                className="flex-1 bg-transparent py-3 text-sm text-navy-900 outline-none placeholder:text-navy-400"
              />
              <button type="submit" className="btn-gold btn-sm">Search</button>
            </form>
            <div className="mt-5">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-navy-400">Popular searches</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {["teddy bear", "wooden", "building blocks", "RC car", "baby", "musical"].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      navigate(`/shop?search=${encodeURIComponent(term)}`);
                    }}
                    className="tag transition hover:border-gold-400 hover:bg-gold-50"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button type="button" className="absolute inset-0 bg-navy-950/55 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-label="Close menu" />
          <div className="absolute right-0 top-0 flex h-full w-[88%] max-w-sm flex-col overflow-y-auto bg-cream shadow-lift">
            <div className="flex items-center justify-between border-b border-navy-900/10 px-5 py-4">
              <Logo />
              <button type="button" onClick={() => setMobileOpen(false)} className="rounded-full p-2 text-navy-500 hover:bg-navy-900/5" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 px-5 py-5">
              <nav className="flex flex-col">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) =>
                      `border-b border-navy-900/[0.06] py-3.5 font-display text-2xl transition ${
                        isActive ? "text-gold-600" : "text-navy-900 hover:text-gold-600"
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
                <Link to="/wishlist" className="border-b border-navy-900/[0.06] py-3.5 font-display text-2xl text-navy-900">
                  Wishlist {wishlistCount > 0 && <span className="ml-1 text-sm text-gold-600">({wishlistCount})</span>}
                </Link>
              </nav>

              <p className="eyebrow mt-7 text-navy-400">Shop by category</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {categories.slice(0, 8).map((cat) => (
                  <Link key={cat.slug} to={`/shop?category=${cat.slug}`} className="flex items-center gap-2 rounded-2xl border border-navy-900/[0.07] bg-white px-3 py-2.5">
                    <span className="text-base">{cat.icon || "🧸"}</span>
                    <span className="text-[11px] font-bold leading-tight text-navy-700">{cat.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-navy-900/10 p-5">
              {user ? (
                <div className="space-y-2">
                  <div className="mb-3 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-400 font-extrabold text-navy-950">{user.name?.charAt(0)}</span>
                    <div>
                      <p className="text-sm font-bold text-navy-900">{user.name}</p>
                      <p className="text-[11px] text-navy-500">{user.email}</p>
                    </div>
                  </div>
                  <Link to="/account" className="btn-outline w-full text-xs">My account</Link>
                  {isAdmin && <Link to="/admin" className="btn-gold w-full text-xs">Admin dashboard</Link>}
                  <button type="button" onClick={handleLogout} className="w-full py-2 text-xs font-bold text-rose-600">Sign out</button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Link to="/login" className="btn-navy w-full text-xs">Sign in</Link>
                  <Link to="/register" className="btn-outline w-full text-xs">Create an account</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
