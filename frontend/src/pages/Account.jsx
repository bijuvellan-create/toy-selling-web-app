import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Heart,
  KeyRound,
  LogOut,
  MapPin,
  Package,
  Pencil,
  Plus,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  User as UserIcon,
  Wand2,
} from "lucide-react";
import api, { getErrorMessage, resolveImage } from "../lib/api";
import { formatDate, formatDateTime, inr, initials, requirementStatusClasses } from "../lib/format";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import { useToast } from "../context/ToastContext";
import StatusBadge from "../components/StatusBadge";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import { EmptyState } from "../components/Loaders";

const TABS = [
  { key: "overview", label: "Overview", icon: UserIcon },
  { key: "orders", label: "My orders", icon: Package },
  { key: "addresses", label: "Addresses", icon: MapPin },
  { key: "requests", label: "Special requests", icon: Wand2 },
  { key: "security", label: "Security", icon: ShieldCheck },
];

const EMPTY_ADDRESS = { label: "Home", line1: "", line2: "", city: "", state: "Karnataka", pincode: "", phone: "", isDefault: false };

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jammu & Kashmir", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

export default function Account() {
  const { user, updateUser, logout } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = TABS.some((t) => t.key === searchParams.get("tab")) ? searchParams.get("tab") : "overview";

  const [orders, setOrders] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [profile, setProfile] = useState({ name: user?.name || "", phone: user?.phone || "" });
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileError, setProfileError] = useState("");

  const [password, setPassword] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const [addressModal, setAddressModal] = useState({ open: false, editId: null });
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [addressBusy, setAddressBusy] = useState(false);
  const [addressError, setAddressError] = useState("");
  const [addressToDelete, setAddressToDelete] = useState(null);
  const [deletingAddress, setDeletingAddress] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      const [orderRes, reqRes] = await Promise.allSettled([api.get("/orders/my"), api.get("/requirements/my")]);
      if (cancelled) return;
      if (orderRes.status === "fulfilled") setOrders(orderRes.value.data.orders || []);
      if (reqRes.status === "fulfilled") setRequests(reqRes.value.data.requirements || []);
      setLoading(false);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (user) setProfile({ name: user.name || "", phone: user.phone || "" });
  }, [user?.name, user?.phone]);

  const setTab = (key) => setSearchParams(key === "overview" ? {} : { tab: key }, { replace: true });

  const savedAddresses = user?.addresses || [];
  const totalSpent = useMemo(
    () => orders.filter((o) => o.paymentStatus === "paid" && o.orderStatus !== "Cancelled").reduce((sum, o) => sum + o.total, 0),
    [orders]
  );
  const activeOrders = orders.filter((o) => !["Delivered", "Cancelled"].includes(o.orderStatus)).length;

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileError("");
    setProfileBusy(true);
    try {
      const { data } = await api.put("/auth/profile", profile);
      updateUser(data.user);
      toast.success("Profile updated");
    } catch (err) {
      setProfileError(getErrorMessage(err, "Could not update your profile."));
    } finally {
      setProfileBusy(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPasswordError("");
    if (password.newPassword !== password.confirmPassword) {
      setPasswordError("New passwords don't match.");
      return;
    }
    setPasswordBusy(true);
    try {
      const { data } = await api.put("/auth/password", {
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      });
      toast.success(data.message);
      setPassword({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setPasswordError(getErrorMessage(err, "Could not change your password."));
    } finally {
      setPasswordBusy(false);
    }
  };

  const openAddAddress = () => {
    setAddressForm({ ...EMPTY_ADDRESS, phone: user?.phone || "" });
    setAddressError("");
    setAddressModal({ open: true, editId: null });
  };

  const openEditAddress = (address) => {
    setAddressForm({
      label: address.label || "Home",
      line1: address.line1 || "",
      line2: address.line2 || "",
      city: address.city || "",
      state: address.state || "Karnataka",
      pincode: address.pincode || "",
      phone: address.phone || user?.phone || "",
      isDefault: Boolean(address.isDefault),
    });
    setAddressError("");
    setAddressModal({ open: true, editId: address._id });
  };

  const saveAddress = async (e) => {
    e.preventDefault();
    setAddressError("");
    setAddressBusy(true);
    try {
      const { editId } = addressModal;
      const { data } = editId
        ? await api.put(`/auth/addresses/${editId}`, addressForm)
        : await api.post("/auth/addresses", addressForm);
      updateUser({ addresses: data.addresses });
      toast.success(editId ? "Address updated" : "Address saved");
      setAddressModal({ open: false, editId: null });
    } catch (err) {
      setAddressError(getErrorMessage(err, "Could not save this address."));
    } finally {
      setAddressBusy(false);
    }
  };

  const deleteAddress = async () => {
    setDeletingAddress(true);
    try {
      const { data } = await api.delete(`/auth/addresses/${addressToDelete._id}`);
      updateUser({ addresses: data.addresses });
      toast.info("Address removed");
      setAddressToDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not remove this address."));
    } finally {
      setDeletingAddress(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.info("You've been signed out. See you soon!");
    window.location.href = "/";
  };

  return (
    <div className="bg-cream">
      <div className="relative overflow-hidden bg-navy-950 text-cream">
        <div className="surface-grain absolute inset-0 opacity-20" />
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gold-400/10 blur-3xl" />
        <div className="container-x relative py-10">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gold-400 font-display text-2xl font-semibold text-navy-950 ring-4 ring-gold-400/20">
                {initials(user?.name) || "P"}
              </span>
              <div>
                <p className="eyebrow text-gold-300">My PlayNest</p>
                <h1 className="mt-1 text-2xl font-light text-cream sm:text-3xl">Hello, {user?.name?.split(" ")[0]}.</h1>
                <p className="mt-0.5 text-[11.5px] text-cream/50">{user?.email} · Member since {formatDate(user?.createdAt, { month: "long", year: "numeric" })}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-center">
                <p className="text-xl font-extrabold text-cream">{orders.length}</p>
                <p className="text-[9px] font-bold uppercase tracking-wider text-cream/45">Orders</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-center">
                <p className="text-xl font-extrabold text-cream">{wishlistCount}</p>
                <p className="text-[9px] font-bold uppercase tracking-wider text-cream/45">Saved</p>
              </div>
              <div className="hidden rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-center sm:block">
                <p className="text-xl font-extrabold text-cream">{inr(totalSpent)}</p>
                <p className="text-[9px] font-bold uppercase tracking-wider text-cream/45">Lifetime</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-x py-8 lg:py-10">
        <div className="grid gap-6 lg:grid-cols-[220px_1fr] lg:gap-8">
          {/* NAV */}
          <aside>
            <nav className="hide-scrollbar flex gap-1 overflow-x-auto rounded-2xl border border-navy-900/[0.07] bg-white p-1.5 lg:sticky lg:top-28 lg:flex-col">
              {TABS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-[12px] font-bold transition ${
                    tab === key ? "bg-navy-900 text-cream" : "text-navy-600 hover:bg-sand"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                  {key === "orders" && activeOrders > 0 && (
                    <span className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-400 px-1 text-[9px] font-extrabold text-navy-950">
                      {activeOrders}
                    </span>
                  )}
                </button>
              ))}
              <button
                type="button"
                onClick={handleLogout}
                className="flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-[12px] font-bold text-rose-600 transition hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </nav>
          </aside>

          <div className="min-w-0">
            {/* OVERVIEW */}
            {tab === "overview" && (
              <div className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { label: "Total orders", value: orders.length, icon: ShoppingBag, tone: "bg-sky/50 text-navy-700" },
                    { label: "In progress", value: activeOrders, icon: Clock, tone: "bg-amber-50 text-amber-700" },
                    { label: "Wishlist", value: wishlistCount, icon: Heart, tone: "bg-rose-50 text-rose-600" },
                  ].map(({ label, value, icon: Icon, tone }) => (
                    <div key={label} className="rounded-3xl border border-navy-900/[0.07] bg-white p-5">
                      <span className={`flex h-9 w-9 items-center justify-center rounded-full ${tone}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <p className="mt-3 text-2xl font-extrabold text-navy-900">{value}</p>
                      <p className="text-[11px] font-semibold text-navy-400">{label}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-3xl border border-navy-900/[0.07] bg-white p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl text-navy-900">Recent orders</h2>
                    <button type="button" onClick={() => setTab("orders")} className="link-arrow text-xs">View all →</button>
                  </div>
                  {loading ? (
                    <div className="mt-4 space-y-3">
                      {[1, 2].map((i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="mt-4 rounded-2xl bg-cream px-5 py-8 text-center">
                      <p className="font-display text-xl text-navy-900">No orders yet</p>
                      <p className="mt-1 text-[12px] text-navy-500">Your toy story is waiting to begin.</p>
                      <Link to="/shop" className="btn-navy btn-sm mt-4">Start shopping</Link>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-2.5">
                      {orders.slice(0, 3).map((order) => (
                        <Link key={order._id} to={`/order/${order._id}`} className="flex items-center gap-3 rounded-2xl border border-navy-900/[0.06] p-3 transition hover:border-gold-300 hover:bg-gold-50/40">
                          <div className="flex -space-x-2">
                            {order.items.slice(0, 3).map((item) => (
                              <img key={item.product} src={resolveImage(item.image)} alt="" className="h-11 w-11 rounded-xl border-2 border-white object-cover" />
                            ))}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[12px] font-bold text-navy-900">{order.orderNumber}</p>
                            <p className="text-[10.5px] text-navy-400">{formatDate(order.createdAt)} · {inr(order.total)}</p>
                          </div>
                          <StatusBadge status={order.orderStatus} />
                          <ArrowRight className="h-4 w-4 shrink-0 text-navy-300" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative overflow-hidden rounded-3xl bg-[#F6EFE3] p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="eyebrow text-gold-600">A little idea</p>
                      <h3 className="mt-1.5 text-xl text-navy-900">Looking for something one-of-a-kind?</h3>
                      <p className="mt-1 max-w-md text-[12px] text-navy-500">Tell our toy team what you have in mind and we'll track it down for you.</p>
                    </div>
                    <Link to="/contact?tab=request" className="btn-gold btn-sm shrink-0">Make a request</Link>
                  </div>
                </div>
              </div>
            )}

            {/* ORDERS */}
            {tab === "orders" && (
              <div>
                <div className="mb-5">
                  <p className="eyebrow text-gold-600">Your orders</p>
                  <h2 className="mt-1.5 text-2xl text-navy-900 sm:text-3xl">Order history</h2>
                </div>

                {loading ? (
                  <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-28 rounded-3xl" />)}</div>
                ) : orders.length === 0 ? (
                  <EmptyState
                    icon={ShoppingBag}
                    title="No orders yet"
                    description="When you place an order, you'll be able to track it here from packing to doorstep."
                    actionLabel="Browse the shop"
                    actionTo="/shop"
                  />
                ) : (
                  <div className="space-y-3">
                    {orders.map((order) => (
                      <article key={order._id} className="overflow-hidden rounded-3xl border border-navy-900/[0.07] bg-white">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-900/[0.06] bg-cream/50 px-4 py-3">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                            <p className="text-[12px] font-extrabold text-navy-900">{order.orderNumber}</p>
                            <p className="text-[10.5px] text-navy-400">Placed {formatDateTime(order.createdAt)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <StatusBadge status={order.paymentStatus} type="payment" dot={false} />
                            <StatusBadge status={order.orderStatus} />
                          </div>
                        </div>
                        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                          <div className="flex flex-1 items-center gap-3">
                            <div className="flex -space-x-3">
                              {order.items.slice(0, 4).map((item) => (
                                <img key={item.product} src={resolveImage(item.image)} alt={item.name} className="h-14 w-14 rounded-xl border-2 border-white bg-sand object-cover" />
                              ))}
                            </div>
                            <div className="min-w-0">
                              <p className="line-clamp-1 text-[12px] font-bold text-navy-900">
                                {order.items.map((i) => i.name).join(", ")}
                              </p>
                              <p className="mt-0.5 text-[10.5px] text-navy-400">
                                {order.items.reduce((s, i) => s + i.quantity, 0)} items · {order.paymentMethod === "cod" ? "Cash on Delivery" : "Paid online"}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-4 border-t border-navy-900/[0.06] pt-3 sm:justify-end sm:border-0 sm:pt-0">
                            <p className="text-base font-extrabold text-navy-900">{inr(order.total)}</p>
                            <Link to={`/order/${order._id}`} className="btn-outline btn-sm py-2">
                              View order <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ADDRESSES */}
            {tab === "addresses" && (
              <div>
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="eyebrow text-gold-600">Delivery</p>
                    <h2 className="mt-1.5 text-2xl text-navy-900 sm:text-3xl">Saved addresses</h2>
                  </div>
                  <button type="button" onClick={openAddAddress} className="btn-navy btn-sm">
                    <Plus className="h-3.5 w-3.5" /> Add address
                  </button>
                </div>

                {savedAddresses.length === 0 ? (
                  <EmptyState
                    icon={MapPin}
                    title="No saved addresses"
                    description="Save an address to breeze through checkout next time."
                  >
                    <button type="button" onClick={openAddAddress} className="btn-gold btn-sm mt-5">Add your first address</button>
                  </EmptyState>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {savedAddresses.map((address) => (
                      <div key={address._id} className="relative rounded-3xl border border-navy-900/[0.08] bg-white p-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="badge bg-navy-900/5 text-navy-600">{address.label || "Address"}</span>
                          {address.isDefault && <span className="badge bg-emerald-50 text-emerald-700"><CheckCircle2 className="h-3 w-3" /> Default</span>}
                        </div>
                        <p className="mt-3 text-[12.5px] font-bold text-navy-900">{user?.name}</p>
                        <p className="mt-1 text-[12px] leading-relaxed text-navy-500">
                          {address.line1}{address.line2 ? `, ${address.line2}` : ""}<br />
                          {address.city}, {address.state} — {address.pincode}
                        </p>
                        <p className="mt-1 text-[11px] text-navy-400">{address.phone || user?.phone}</p>
                        <div className="mt-3 flex items-center gap-2 border-t border-navy-900/[0.06] pt-3">
                          <button type="button" onClick={() => openEditAddress(address)} className="flex items-center gap-1.5 text-[11px] font-bold text-navy-600 hover:text-gold-700">
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </button>
                          <span className="text-navy-200">|</span>
                          <button type="button" onClick={() => setAddressToDelete(address)} className="flex items-center gap-1.5 text-[11px] font-bold text-rose-500 hover:text-rose-600">
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* REQUESTS */}
            {tab === "requests" && (
              <div>
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="eyebrow text-gold-600">Special requests</p>
                    <h2 className="mt-1.5 text-2xl text-navy-900 sm:text-3xl">Toys we're hunting for you</h2>
                  </div>
                  <Link to="/contact?tab=request" className="btn-navy btn-sm">
                    <Plus className="h-3.5 w-3.5" /> New request
                  </Link>
                </div>

                {loading ? (
                  <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="skeleton h-32 rounded-3xl" />)}</div>
                ) : requests.length === 0 ? (
                  <EmptyState
                    icon={Wand2}
                    title="No special requests yet"
                    description="Can't find the perfect toy? Tell us what you're looking for and our team will help."
                    actionLabel="Make a request"
                    actionTo="/contact?tab=request"
                  />
                ) : (
                  <div className="space-y-3">
                    {requests.map((req) => (
                      <div key={req._id} className="rounded-3xl border border-navy-900/[0.07] bg-white p-5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-[13.5px] font-bold text-navy-900">{req.requestedProduct}</h3>
                              <span className={`badge ${requirementStatusClasses[req.status] || ""}`}>{req.status}</span>
                            </div>
                            <p className="mt-1 text-[10.5px] text-navy-400">
                              {req.category} · Submitted {formatDate(req.createdAt)}{req.budget > 0 ? ` · Budget ${inr(req.budget)}` : ""}
                            </p>
                          </div>
                        </div>
                        <p className="mt-3 text-[12px] leading-relaxed text-navy-600">{req.requirements}</p>
                        {req.adminNotes && (
                          <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-[11px] leading-relaxed text-navy-500">
                            <span className="font-bold text-navy-700">Note from our team:</span> {req.adminNotes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SECURITY */}
            {tab === "security" && (
              <div className="space-y-5">
                <div>
                  <p className="eyebrow text-gold-600">Your details</p>
                  <h2 className="mt-1.5 text-2xl text-navy-900 sm:text-3xl">Profile & security</h2>
                </div>

                <form onSubmit={saveProfile} className="rounded-3xl border border-navy-900/[0.07] bg-white p-5 sm:p-6">
                  <h3 className="flex items-center gap-2 text-lg text-navy-900"><Settings className="h-4 w-4 text-gold-600" /> Personal details</h3>
                  {profileError && <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-[11.5px] font-semibold text-rose-600">{profileError}</p>}
                  <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="label">Full name</label>
                      <input required minLength={2} value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} className="input" />
                    </div>
                    <div>
                      <label className="label">Mobile number</label>
                      <input value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} className="input" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="label">Email address</label>
                      <input value={user?.email || ""} disabled className="input cursor-not-allowed bg-navy-900/[0.03] text-navy-400" />
                      <p className="mt-1 text-[10px] text-navy-400">Email changes need a quick note to our support team.</p>
                    </div>
                  </div>
                  <button type="submit" disabled={profileBusy} className="btn-gold btn-sm mt-4">
                    {profileBusy ? "Saving…" : "Save changes"}
                  </button>
                </form>

                <form onSubmit={changePassword} className="rounded-3xl border border-navy-900/[0.07] bg-white p-5 sm:p-6">
                  <h3 className="flex items-center gap-2 text-lg text-navy-900"><KeyRound className="h-4 w-4 text-gold-600" /> Change password</h3>
                  {passwordError && <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-[11.5px] font-semibold text-rose-600">{passwordError}</p>}
                  <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="label">Current password</label>
                      <input type="password" required value={password.currentPassword} onChange={(e) => setPassword((p) => ({ ...p, currentPassword: e.target.value }))} className="input" autoComplete="current-password" />
                    </div>
                    <div>
                      <label className="label">New password</label>
                      <input type="password" required minLength={6} value={password.newPassword} onChange={(e) => setPassword((p) => ({ ...p, newPassword: e.target.value }))} className="input" autoComplete="new-password" />
                    </div>
                    <div>
                      <label className="label">Confirm new password</label>
                      <input type="password" required value={password.confirmPassword} onChange={(e) => setPassword((p) => ({ ...p, confirmPassword: e.target.value }))} className="input" autoComplete="new-password" />
                    </div>
                  </div>
                  <button type="submit" disabled={passwordBusy} className="btn-navy btn-sm mt-4">
                    {passwordBusy ? "Updating…" : "Update password"}
                  </button>
                </form>

                <div className="rounded-3xl border border-navy-900/[0.07] bg-[#F8F2E7] p-5">
                  <p className="flex items-center gap-2 text-[12px] font-bold text-navy-800"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Your privacy matters</p>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-navy-500">
                    We never sell your data. Passwords are hashed with bcrypt and payments are handled entirely by Razorpay — we never see your card details.
                  </p>
                  <button type="button" onClick={handleLogout} className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-600 hover:text-rose-700">
                    <LogOut className="h-3.5 w-3.5" /> Sign out of this device
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={addressModal.open}
        title={addressModal.editId ? "Edit address" : "Add a new address"}
        subtitle="We'll use this to deliver your toys safely."
        onClose={() => setAddressModal({ open: false, editId: null })}
      >
        <form onSubmit={saveAddress}>
          {addressError && <p className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-[11.5px] font-semibold text-rose-600">{addressError}</p>}
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="label">Label</label>
              <select value={addressForm.label} onChange={(e) => setAddressForm((p) => ({ ...p, label: e.target.value }))} className="input">
                {["Home", "Work", "Parents", "Other"].map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Phone</label>
              <input value={addressForm.phone} onChange={(e) => setAddressForm((p) => ({ ...p, phone: e.target.value }))} className="input" placeholder="98765 43210" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Address line 1</label>
              <input required value={addressForm.line1} onChange={(e) => setAddressForm((p) => ({ ...p, line1: e.target.value }))} className="input" placeholder="House / flat, street, area" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Address line 2</label>
              <input value={addressForm.line2} onChange={(e) => setAddressForm((p) => ({ ...p, line2: e.target.value }))} className="input" placeholder="Landmark, apartment, floor" />
            </div>
            <div>
              <label className="label">City</label>
              <input required value={addressForm.city} onChange={(e) => setAddressForm((p) => ({ ...p, city: e.target.value }))} className="input" placeholder="Bengaluru" />
            </div>
            <div>
              <label className="label">PIN code</label>
              <input required value={addressForm.pincode} onChange={(e) => setAddressForm((p) => ({ ...p, pincode: e.target.value }))} className="input" placeholder="560034" maxLength={6} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">State</label>
              <select required value={addressForm.state} onChange={(e) => setAddressForm((p) => ({ ...p, state: e.target.value }))} className="input">
                <option value="">Choose a state</option>
                {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <label className="mt-4 flex cursor-pointer items-center gap-2 text-[11.5px] font-semibold text-navy-600">
            <input type="checkbox" checked={addressForm.isDefault} onChange={(e) => setAddressForm((p) => ({ ...p, isDefault: e.target.checked }))} className="h-4 w-4 rounded border-navy-900/20 text-gold-500 focus:ring-gold-400" />
            Set as my default delivery address
          </label>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setAddressModal({ open: false, editId: null })} className="btn-outline btn-sm">Cancel</button>
            <button type="submit" disabled={addressBusy} className="btn-gold btn-sm">{addressBusy ? "Saving…" : "Save address"}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(addressToDelete)}
        title="Remove this address?"
        message="You can always add it again later."
        confirmLabel="Remove address"
        loading={deletingAddress}
        onConfirm={deleteAddress}
        onClose={() => setAddressToDelete(null)}
      />
    </div>
  );
}
