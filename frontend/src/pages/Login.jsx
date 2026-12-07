import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, ArrowRight, KeyRound } from "lucide-react";
import AuthShell from "../components/AuthShell";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../lib/api";

const DEMO = [
  { label: "Customer demo", email: "aarav@example.com", password: "Customer@123" },
  { label: "Admin demo", email: "admin@playnest.com", password: "Admin@12345" },
];

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect");

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form.email.trim(), form.password);
      toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
      if (redirect) navigate(redirect, { replace: true });
      else if (user.role === "admin") navigate("/admin", { replace: true });
      else navigate("/account", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Incorrect email or password."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Good to see you"
      accent="again."
      description="Sign in to track orders, save favourites and check out faster."
      image="/images/bear.jpg"
      footer={
        <>
          New to the nest?{" "}
          <Link to={`/register${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`} className="font-bold text-gold-700 hover:text-gold-600">
            Create an account
          </Link>
        </>
      }
    >
      {error && (
        <div role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12px] font-semibold text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="label">Email address</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            placeholder="you@example.com"
            className="input input-lg"
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="label mb-0">Password</label>
            <Link to="/forgot-password" className="text-[10.5px] font-bold text-gold-700 hover:text-gold-600">Forgot password?</Link>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="Your password"
              className="input input-lg pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 text-navy-400 hover:bg-navy-900/5 hover:text-navy-700"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-gold w-full py-3.5">
          {loading ? "Signing in…" : "Sign in"}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      <div className="relative my-6 text-center">
        <span className="relative z-10 bg-cream px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-navy-300">Try a demo account</span>
        <span className="absolute left-0 right-0 top-1/2 h-px bg-navy-900/10" />
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {DEMO.map((demo) => (
          <button
            key={demo.label}
            type="button"
            onClick={() => setForm({ email: demo.email, password: demo.password })}
            className="flex items-center gap-2 rounded-2xl border border-navy-900/10 bg-white px-3 py-2.5 text-left transition hover:border-gold-400 hover:bg-gold-50/50"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand text-gold-700">
              <KeyRound className="h-3.5 w-3.5" />
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] font-bold text-navy-800">{demo.label}</span>
              <span className="block truncate text-[9.5px] text-navy-400">{demo.email}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-[10px] leading-relaxed text-navy-400">
        Demo passwords are pre-filled when you tap a card. Admin: Admin@12345 · Customer: Customer@123
      </p>
    </AuthShell>
  );
}
