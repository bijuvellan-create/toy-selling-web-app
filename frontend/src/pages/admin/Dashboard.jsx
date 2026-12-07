import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Mail,
  MessageSquare,
  Package,
  ShoppingCart,
  Sparkles,
  TicketPercent,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import api, { getErrorMessage, resolveImage } from "../../lib/api";
import { compactNumber, formatDate, inr } from "../../lib/format";
import { useAuth } from "../../context/AuthContext";
import StatCard from "../../components/admin/StatCard";
import StatusBadge from "../../components/StatusBadge";
import { SkeletonLine } from "../../components/Loaders";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PIE_COLORS = ["#E9B44C", "#5A7C9F", "#8AA4C1", "#C9D8C5", "#BE8321", "#B9C9DC"];

const formatMonth = (id) => (id ? `${MONTHS[id.month - 1]} ${String(id.year).slice(2)}` : "");

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/stats");
      setData(res.data);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load dashboard data."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chartData = useMemo(
    () =>
      (data?.monthlySales || []).map((row) => ({
        month: formatMonth(row._id),
        revenue: row.revenue,
        orders: row.orders,
      })),
    [data]
  );

  const statusData = useMemo(
    () =>
      Object.entries(data?.statusCounts || {})
        .filter(([, count]) => count > 0)
        .map(([name, value]) => ({ name, value })),
    [data]
  );

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl bg-white p-5">
              <SkeletonLine className="h-10 w-10 rounded-xl" />
              <SkeletonLine className="mt-4 h-6 w-24" />
              <SkeletonLine className="mt-2 h-3 w-16" />
            </div>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
          <div className="skeleton h-80 rounded-2xl" />
          <div className="skeleton h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-rose-500" />
        <h2 className="mt-3 text-xl text-navy-900">Dashboard unavailable</h2>
        <p className="mt-1 text-sm text-navy-500">{error}</p>
        <button type="button" onClick={load} className="btn-navy btn-sm mt-5">Try again</button>
      </div>
    );
  }

  const { stats, recentOrders, recentRequirements, lowStock, bestSellers } = data;

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-3xl bg-navy-950 px-5 py-6 text-cream sm:px-7">
        <div className="surface-grain absolute inset-0 opacity-20" />
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-gold-400/15 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-gold-300">
              <Sparkles className="h-3 w-3" /> The nest at a glance
            </p>
            <h2 className="mt-2 text-2xl font-light text-cream sm:text-[28px]">
              {greeting}, {user?.name?.split(" ")[0]}. <em className="italic text-gold-400">Here's today.</em>
            </h2>
            <p className="mt-1 text-[11.5px] text-cream/50">
              {stats.pendingOrders} orders need attention · {stats.newEnquiries} new requests · {stats.newMessages} new messages
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/admin/orders" className="btn-gold btn-sm">
              <ShoppingCart className="h-3.5 w-3.5" /> Manage orders
            </Link>
            <Link to="/" className="btn border border-cream/20 text-xs text-cream hover:bg-white/10">
              View storefront <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Wallet} label="Total revenue" value={inr(stats.totalRevenue)} hint="From paid, non-cancelled orders" tone="gold" />
        <StatCard icon={ShoppingCart} label="Total orders" value={stats.totalOrders} hint={`${stats.completedOrders} delivered`} tone="navy" />
        <StatCard icon={Users} label="Customers" value={stats.totalCustomers} hint="Registered shoppers" tone="sky" />
        <StatCard icon={TrendingUp} label="Avg. order value" value={inr(stats.avgOrderValue)} hint="Across paid orders" tone="green" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Pending orders", value: stats.pendingOrders, icon: Package, tone: "text-amber-600 bg-amber-50", to: "/admin/orders" },
          { label: "New requirements", value: stats.newEnquiries, icon: MessageSquare, tone: "text-sky-600 bg-sky-50", to: "/admin/requirements" },
          { label: "Unread messages", value: stats.newMessages, icon: Mail, tone: "text-indigo-600 bg-indigo-50", to: "/admin/messages" },
          { label: "Low stock items", value: stats.lowStockCount, icon: AlertTriangle, tone: "text-rose-600 bg-rose-50", to: "/admin/products" },
        ].map(({ label, value, icon: Icon, tone, to }) => (
          <Link key={label} to={to} className="flex items-center gap-3 rounded-2xl border border-navy-900/[0.07] bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-card">
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-lg font-extrabold leading-none text-navy-900">{value}</p>
              <p className="mt-1 text-[9.5px] font-bold uppercase tracking-wider text-navy-400">{label}</p>
            </div>
            <ArrowRight className="ml-auto h-4 w-4 text-navy-200" />
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-navy-900/[0.07] bg-white p-4 sm:p-5">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-[15px] font-bold text-navy-900">Revenue trend</h3>
              <p className="text-[10.5px] text-navy-400">Last 6 months, paid orders only</p>
            </div>
            <span className="badge bg-emerald-50 text-emerald-600"><TrendingUp className="h-3 w-3" /> Live</span>
          </div>
          <div className="mt-4 h-[240px] w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#E9B44C" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="#E9B44C" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(10,23,40,0.06)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#8AA4C1" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#8AA4C1" }} axisLine={false} tickLine={false} tickFormatter={(v) => compactNumber(v)} />
                  <Tooltip
                    formatter={(value, name) => [name === "revenue" ? inr(value) : value, name === "revenue" ? "Revenue" : "Orders"]}
                    contentStyle={{ borderRadius: 12, border: "1px solid rgba(10,23,40,0.1)", fontSize: 11 }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#D99F32" strokeWidth={2.5} fill="url(#revenueFill)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-navy-400">No sales yet — they'll appear here.</div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-navy-900/[0.07] bg-white p-4 sm:p-5">
          <h3 className="text-[15px] font-bold text-navy-900">Order status</h3>
          <p className="text-[10.5px] text-navy-400">Where everything stands</p>
          {statusData.length > 0 ? (
            <>
              <div className="mx-auto mt-2 h-[170px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={3}>
                      {statusData.map((entry, i) => (
                        <Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid rgba(10,23,40,0.1)", fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
                {statusData.map((entry, i) => (
                  <div key={entry.name} className="flex items-center gap-1.5 text-[10px]">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="truncate text-navy-500">{entry.name}</span>
                    <span className="ml-auto font-bold text-navy-800">{entry.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex h-[230px] items-center justify-center text-xs text-navy-400">No orders yet.</div>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="overflow-hidden rounded-2xl border border-navy-900/[0.07] bg-white">
          <div className="flex items-center justify-between border-b border-navy-900/[0.06] px-4 py-3.5 sm:px-5">
            <h3 className="text-[15px] font-bold text-navy-900">Recent orders</h3>
            <Link to="/admin/orders" className="link-arrow text-[11px]">View all <ArrowRight className="h-3 w-3" /></Link>
          </div>
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 ? (
                  <tr><td colSpan={4} className="py-8 text-center text-navy-400">No recent orders</td></tr>
                ) : (
                  recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td>
                        <p className="text-[12px] font-bold text-navy-900">{order.orderNumber}</p>
                        <p className="text-[10px] text-navy-400">{formatDate(order.createdAt)}</p>
                      </td>
                      <td>
                        <p className="text-[11.5px] font-semibold text-navy-700">{order.shippingAddress?.fullName}</p>
                        <p className="text-[10px] text-navy-400">{order.items?.length} items</p>
                      </td>
                      <td className="text-[12px] font-extrabold text-navy-900">{inr(order.total)}</td>
                      <td><StatusBadge status={order.orderStatus} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-navy-900/[0.07] bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-navy-900">Best sellers</h3>
              <BarChart3 className="h-4 w-4 text-gold-500" />
            </div>
            <div className="mt-3 space-y-3">
              {bestSellers.length === 0 ? (
                <p className="py-4 text-center text-xs text-navy-400">No sales data yet.</p>
              ) : (
                bestSellers.slice(0, 5).map((item) => (
                  <div key={item._id} className="flex items-center gap-2.5">
                    <img src={resolveImage(item.image)} alt={item.name} className="h-9 w-9 rounded-lg bg-sand object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-[11.5px] font-semibold text-navy-800">{item.name}</p>
                      <p className="text-[10px] text-navy-400">{item.units} sold</p>
                    </div>
                    <span className="text-[11px] font-bold text-navy-900">{inr(item.revenue)}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-navy-900/[0.07] bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-navy-900">Low stock</h3>
              <AlertTriangle className="h-4 w-4 text-rose-400" />
            </div>
            <div className="mt-3 space-y-2.5">
              {lowStock.length === 0 ? (
                <p className="py-4 text-center text-xs text-navy-400">Everything is well stocked.</p>
              ) : (
                lowStock.map((product) => (
                  <Link key={product._id} to="/admin/products" className="flex items-center gap-2.5">
                    <img src={resolveImage(product.images?.[0])} alt="" className="h-8 w-8 rounded-lg bg-sand object-cover" />
                    <p className="line-clamp-1 flex-1 text-[11px] font-semibold text-navy-700">{product.name}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${product.stock === 0 ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-600"}`}>
                      {product.stock} left
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-navy-900/[0.07] bg-white">
        <div className="flex items-center justify-between border-b border-navy-900/[0.06] px-4 py-3.5 sm:px-5">
          <h3 className="text-[15px] font-bold text-navy-900">Latest customer requirements</h3>
          <Link to="/admin/requirements" className="link-arrow text-[11px]">View all <ArrowRight className="h-3 w-3" /></Link>
        </div>
        <div className="divide-y divide-navy-900/[0.06]">
          {recentRequirements.length === 0 ? (
            <p className="py-8 text-center text-xs text-navy-400">No special requests yet.</p>
          ) : (
            recentRequirements.map((req) => (
              <div key={req._id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand text-[10px] font-bold text-navy-600">
                  {req.name?.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11.5px] font-bold text-navy-900">{req.requestedProduct}</p>
                  <p className="text-[10px] text-navy-400">{req.name} · {req.email} · {formatDate(req.createdAt)}</p>
                </div>
                <StatusBadge status={req.status} type="requirement" />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
