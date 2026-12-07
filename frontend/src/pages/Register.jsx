import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import AuthShell from "../components/AuthShell";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../lib/api";

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Those passwords don't match. Please check and try again.");
      return;
    }
    if (!agreed) {
      setError("Please accept our terms and privacy policy to continue.");
      return;
    }
    setLoading(true);
    try {
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      toast.success(`Welcome to PlayNest, ${user.name.split(" ")[0]}!`);
      if (redirect) navigate(redirect, { replace: true });
      else navigate("/account", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "We couldn't create your account. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Join the nest"
      title="Create your"
      accent="PlayNest account."
      description="Save favourites, track orders and get first dibs on new arrivals. It takes less than a minute."
      image="/images/stacker.jpg"
      footer={
        <>
          Already have an account?{" "}
          <Link to={`/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`} className="font-bold text-gold-700 hover:text-gold-600">
            Sign in
          </Link>
        </>
      }
    >
      {error && (
        <div role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12px] font-semibold text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label htmlFor="name" className="label">Full name</label>
          <input id="name" required minLength={2} value={form.name} onChange={set("name")} placeholder="Aarav Sharma" autoComplete="name" className="input" />
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="email" className="label">Email address</label>
            <input id="email" type="email" required value={form.email} onChange={set("email")} placeholder="you@example.com" autoComplete="email" className="input" />
          </div>
          <div>
            <label htmlFor="phone" className="label">Mobile number</label>
            <input id="phone" required value={form.phone} onChange={set("phone")} placeholder="98765 43210" autoComplete="tel" className="input" />
          </div>
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              value={form.password}
              onChange={set("password")}
              placeholder="At least 6 characters"
              autoComplete="new-password"
              className="input pr-12"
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
        <div>
          <label htmlFor="confirmPassword" className="label">Confirm password</label>
          <input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            required
            value={form.confirmPassword}
            onChange={set("confirmPassword")}
            placeholder="Type it once more"
            autoComplete="new-password"
            className="input"
          />
        </div>

        <label className="flex cursor-pointer items-start gap-2 pt-1 text-[11px] leading-relaxed text-navy-500">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-navy-900/20 text-gold-500 focus:ring-gold-400"
          />
          <span>
            I agree to the PlayNest <Link to="/about" className="font-semibold text-navy-800 underline decoration-gold-400/60 underline-offset-2">terms of service</Link> and{" "}
            <Link to="/about" className="font-semibold text-navy-800 underline decoration-gold-400/60 underline-offset-2">privacy policy</Link>.
          </span>
        </label>

        <button type="submit" disabled={loading} className="btn-gold w-full py-3.5">
          {loading ? "Creating your account…" : "Create account"}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      <p className="mt-4 text-center text-[10px] leading-relaxed text-navy-400">
        We only use your details to run your account and deliver your orders. No spam, ever.
      </p>
    </AuthShell>
  );
}
