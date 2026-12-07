import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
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
  BarChart3,
  Download,
  FileSpreadsheet,
  Loader2,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import api, { getErrorMessage } from "../../lib/api";
import { compactNumber, formatDate, formatDateTime, inr } from "../../lib/format";
import StatCard from "../../components/admin/StatCard";
import StatusBadge from "../../components/StatusBadge";
import AdminPageHeader from "../../components/admin/AdminPageHeader";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PIE_COLORS = ["#E9B44C", "#5A7C9F", "#8AA4C1", "#C9D8C5", "#BE8321", "#B9C9DC", "#D98C8C"];

const monthLabel = (id) => (id ? `${MONTHS[id.month - 1]} ${String(id.year).slice(2)}` : "");

export default function AdminReports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data: res } = await api.get("/admin/reports");
      setData(res);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load reports."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const salesData = useMemo(
    () =>
      (data?.monthlySales || []).map((row) => ({
        month: monthLabel(row._id),
        revenue: row.revenue,
        orders: row.orders,
      })),
    [data]
  );

  const registrationData = useMemo(
    () =>
      (data?.monthlyRegistrations || []).map((row) => ({
        month: monthLabel(row._id),
        customers: row.customers,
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

  const bestSellers = data?.bestSellers || [];
  const pendingOrders = data?.pendingOrders || [];
  const avgOrderValue = data?.paidOrders ? Math.round(data.totalRevenue / data.paidOrders) : 0;
  const paidRate = data?.totalOrders ? Math.round((data.paidOrders / data.totalOrders) * 100) : 0;

  const downloadCsv = (filename, rows) => {
    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const escape = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const csv = [headers.join(","), ...rows.map((row) => headers.map((h) => escape(row[h])).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportSales = () => {
    downloadCsv(
      "playnest-monthly-sales.csv",
      salesData.map((row) => ({ Month: row.month, Revenue: row.revenue, Orders: row.orders }))
    );
  };

  const exportProducts = () => {
    downloadCsv(
      "playnest-best-sellers.csv",
      bestSellers.map((item, index) => ({
        Rank: index + 1,
        Product: item.name,
        Units: item.units,
        Revenue: item.revenue,
      }))
    );
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
        </div>
        <div className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
          <div className="skeleton h-80 rounded-2xl" />
          <div className="skeleton h-80 rounded-2xl" />
        </div>
        <div className="skeleton h-72 rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-rose-500" />
        <p className="mt-3 text-sm text-rose-600">{error}</p>
        <button type="button" onClick={load} className="btn-navy btn-sm mt-3">Try again</button>
      </div>
    );
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Insights"
        title="Reports & insights"
        description="A twelve-month view of revenue, customers and the toys that are finding their way home."
      >
        <button type="button" onClick={exportSales} disabled={!salesData.length} className="btn-outline btn-sm">
          <Download className="h-3.5 w-3.5" /> Sales CSV
        </button>
        <button type="button" onClick={exportProducts} disabled={!bestSellers.length} className="btn-navy btn-sm">
          <FileSpreadsheet className="h-3.5 w-3.5" /> Products CSV
        </button>
      </AdminPageHeader>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Wallet} label="Revenue" value={inr(data?.totalRevenue || 0)} hint="Paid, non-cancelled orders" tone="gold" />
        <StatCard icon={ShoppingBag} label="Paid orders" value={data?.paidOrders || 0} hint={`${paidRate}% of all orders`} tone="navy" />
        <StatCard icon={ShoppingCart} label="All orders" value={data?.totalOrders || 0} hint={`${pendingOrders.length} need attention`} tone="sky" />
        <StatCard icon={TrendingUp} label="Avg. order value" value={inr(avgOrderValue)} hint="Across paid orders" tone="green" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.45fr_1fr]">
        <div className="rounded-2xl border border-navy-900/[0.07] bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-bold text-navy-900">Revenue & orders</h3>
              <p className="text-[10.5px] text-navy-400">Monthly totals, excluding cancelled orders</p>
            </div>
            <span className="badge bg-gold-50 text-gold-700"><BarChart3 className="h-3 w-3" /> 12 months</span>
          </div>
          <div className="mt-4 h-[280px] w-full">
            {salesData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={salesData} margin={{ top: 5, right: 4, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="barGold" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#E9B44C" stopOpacity={0.95} />
                      <stop offset="100%" stopColor="#E9B44C" stopOpacity={0.45} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(10,23,40,0.06)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#8AA4C1" }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="left" tick={{ fontSize: 10, fill: "#8AA4C1" }} axisLine={false} tickLine={false} tickFormatter={(v) => compactNumber(v)} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: "#8AA4C1" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    formatter={(value, name) => [name === "revenue" ? inr(value) : value, name === "revenue" ? "Revenue" : "Orders"]}
                    contentStyle={{ borderRadius: 12, border: "1px solid rgba(10,23,40,0.1)", fontSize: 11 }}
                  />
                  <Bar yAxisId="left" type="monotone" dataKey="revenue" fill="url(#barGold)" radius={[6, 6, 0, 0]} barSize={22} />
                  <Line yAxisId="right" type="monotone" dataKey="orders" stroke="#0A1728" strokeWidth={2} dot={{ r: 2.5, fill: "#E9B44C", stroke: "#0A1728", strokeWidth: 1.5 }} />
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart label="No sales yet — your first order will appear here." />
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-navy-900/[0.07] bg-white p-4 sm:p-5">
          <h3 className="text-[15px] font-bold text-navy-900">Order status mix</h3>
          <p className="text-[10.5px] text-navy-400">Where every order stands right now</p>
          {statusData.length ? (
            <>
              <div className="mx-auto mt-2 h-[170px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={74} paddingAngle={3}>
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
            <EmptyChart label="No orders to report yet." />
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1.1fr]">
        <div className="rounded-2xl border border-navy-900/[0.07] bg-white p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-bold text-navy-900">New customers</h3>
              <p className="text-[10.5px] text-navy-400">Registrations per month</p>
            </div>
            <span className="badge bg-sky/60 text-navy-700"><Users className="h-3 w-3" /> Growth</span>
          </div>
          <div className="mt-4 h-[230px] w-full">
            {registrationData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={registrationData} margin={{ top: 5, right: 5, left: -22, bottom: 0 }}>
                  <defs>
                    <linearGradient id="customerFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#5A7C9F" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#5A7C9F" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(10,23,40,0.06)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#8AA4C1" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#8AA4C1" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid rgba(10,23,40,0.1)", fontSize: 11 }} />
                  <Area type="monotone" dataKey="customers" stroke="#3B5F84" strokeWidth={2.5} fill="url(#customerFill)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart label="No new customer registrations in this period." />
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-navy-900/[0.07] bg-white p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-bold text-navy-900">Best-selling toys</h3>
              <p className="text-[10.5px] text-navy-400">By units sold across all orders</p>
            </div>
            <button type="button" onClick={exportProducts} disabled={!bestSellers.length} className="text-[10.5px] font-bold text-gold-700 hover:text-gold-600 disabled:opacity-40">
              Export
            </button>
          </div>
          <div className="mt-4 h-[230px] w-full">
            {bestSellers.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bestSellers.slice(0, 7)} layout="vertical" margin={{ top: 0, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(10,23,40,0.06)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: "#8AA4C1" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={118}
                    tick={{ fontSize: 9.5, fill: "#294765" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => (value.length > 20 ? `${value.slice(0, 19)}…` : value)}
                  />
                  <Tooltip
                    formatter={(value, name) => [name === "units" ? `${value} units` : inr(value), name === "units" ? "Sold" : name]}
                    contentStyle={{ borderRadius: 12, border: "1px solid rgba(10,23,40,0.1)", fontSize: 11 }}
                  />
                  <Bar dataKey="units" fill="#E9B44C" radius={[0, 5, 5, 0]} barSize={13} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart label="Once orders start flowing, your heroes will show up here." />
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-navy-900/[0.07] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-900/[0.06] px-4 py-3.5 sm:px-5">
          <div>
            <h3 className="text-[15px] font-bold text-navy-900">Orders needing attention</h3>
            <p className="text-[10.5px] text-navy-400">Pending, confirmed or processing</p>
          </div>
          <Link to="/admin/orders" className="link-arrow text-[11px]">Open orders <ArrowRight className="h-3 w-3" /></Link>
        </div>
        {pendingOrders.length === 0 ? (
          <div className="p-8 text-center">
            <p className="font-display text-lg text-navy-900">All caught up</p>
            <p className="mt-1 text-xs text-navy-400">No orders waiting for action.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Placed</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th className="text-right">View</th>
                </tr>
              </thead>
              <tbody>
                {pendingOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="text-[12px] font-bold text-navy-900">{order.orderNumber}</td>
                    <td>
                      <p className="text-[11.5px] font-semibold text-navy-800">{order.shippingAddress?.fullName}</p>
                      <p className="text-[10px] text-navy-400">{order.shippingAddress?.city}</p>
                    </td>
                    <td className="text-[10.5px] text-navy-500">{formatDateTime(order.createdAt)}</td>
                    <td className="text-[12px] font-extrabold text-navy-900">{inr(order.total)}</td>
                    <td><StatusBadge status={order.orderStatus} /></td>
                    <td>
                      <div className="flex justify-end">
                        <Link to="/admin/orders" className="rounded-lg p-2 text-navy-400 hover:bg-navy-900/5 hover:text-navy-800" aria-label={`View ${order.orderNumber}`}>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="mt-4 flex items-center justify-end gap-1.5 text-[10px] text-navy-400">
        <Loader2 className="hidden h-3 w-3" /> Reports generated live from your store data · {formatDate(new Date())}
      </p>
    </div>
  );
}

function EmptyChart({ label }) {
  return (
    <div className="flex h-full items-center justify-center rounded-xl bg-cream/60 px-6 text-center text-[11px] text-navy-400">
      {label}
    </div>
  );
}
