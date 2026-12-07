import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Package,
  PanelLeftClose,
  Shapes,
  ShoppingCart,
  Store,
  Ticket,
  UserCog,
  Users,
  X,
} from "lucide-react";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { initials } from "../lib/format";

const NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: Shapes },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/requirements", label: "Requirements", icon: MessageSquare },
  { to: "/admin/messages", label: "Messages", icon: Mail },
  { to: "/admin/coupons", label: "Coupons", icon: Ticket },
  { to: "/admin/reports", label: "Reports", icon: BarChart3 },
];

const TITLES = {
  "/admin": "Dashboard overview",
  "/admin/orders": "Orders",
  "/admin/products": "Products",
  "/admin/categories": "Categories",
  "/admin/customers": "Customers",
  "/admin/requirements": "Customer requirements",
  "/admin/messages": "Contact messages",
  "/admin/coupons": "Coupons",
  "/admin/reports": "Reports & insights",
};

export default function AdminLayout() {
  const { user, logout, isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!isAdmin) return null;

  const handleLogout = () => {
    logout();
    toast.info("Signed out of the admin dashboard");
    navigate("/");
  };

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-5">
        <Logo light compact />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-full p-1.5 text-cream/50 hover:bg-white/10 hover:text-cream lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-5 pb-4">
        <div className="flex items-center gap-2.5 rounded-2xl border border-gold-400/20 bg-gold-400/10 px-3 py-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold-400 text-[10px] font-extrabold text-navy-950">
            {initials(user?.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11.5px] font-bold text-cream">{user?.name}</p>
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-gold-300/80">Administrator</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        <p className="px-2.5 pb-1.5 pt-2 text-[9px] font-bold uppercase tracking-[0.18em] text-cream/30">Manage the nest</p>
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12.5px] font-semibold transition ${
                isActive ? "bg-gold-400 text-navy-950 shadow-[0_8px_20px_-12px_rgba(233,180,76,0.8)]" : "text-cream/60 hover:bg-white/[0.06] hover:text-cream"
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12px] font-semibold text-cream/55 transition hover:bg-white/[0.06] hover:text-cream"
        >
          <Store className="h-4 w-4" /> View storefront
          <ExternalLink className="ml-auto h-3 w-3 opacity-60" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12px] font-semibold text-rose-300/80 transition hover:bg-rose-500/10 hover:text-rose-300"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F3EEE5]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] bg-navy-950 lg:block">
        <div className="surface-grain pointer-events-none absolute inset-0 opacity-[0.14]" />
        <div className="relative h-full">{SidebarContent}</div>
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={() => setOpen(false)} aria-label="Close menu" />
          <aside className="absolute left-0 top-0 h-full w-[268px] bg-navy-950 shadow-lift">
            <div className="surface-grain pointer-events-none absolute inset-0 opacity-[0.14]" />
            <div className="relative h-full">{SidebarContent}</div>
          </aside>
        </div>
      )}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 border-b border-navy-900/[0.07] bg-[#F3EEE5]/95 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="rounded-xl bg-white p-2 text-navy-600 shadow-sm lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4.5 w-4.5" />
              </button>
              <div>
                <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-gold-700">PlayNest admin</p>
                <h1 className="text-[15px] font-bold text-navy-900 sm:text-base">{TITLES[location.pathname] || "Dashboard"}</h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link to="/admin/orders" className="relative hidden rounded-full bg-white p-2.5 text-navy-500 shadow-sm transition hover:text-navy-900 sm:flex" aria-label="Orders">
                <Bell className="h-4 w-4" />
              </Link>
              <div className="hidden h-6 w-px bg-navy-900/10 sm:block" />
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-[11px] font-extrabold text-gold-300">
                  {initials(user?.name)}
                </span>
                <div className="hidden sm:block">
                  <p className="text-[11.5px] font-bold leading-tight text-navy-900">{user?.name}</p>
                  <p className="text-[9.5px] text-navy-400">Administrator</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>

        <footer className="border-t border-navy-900/[0.06] px-4 py-5 text-[10.5px] text-navy-400 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p>© {new Date().getFullYear()} PlayNest · Admin console</p>
            <p className="flex items-center gap-1">Built with care <ChevronRight className="h-3 w-3" /> Play. Learn. Grow.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
