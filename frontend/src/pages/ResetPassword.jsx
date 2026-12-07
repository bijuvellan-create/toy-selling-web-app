import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, KeyRound } from "lucide-react";
import AuthShell from "../components/AuthShell";
import api, { getErrorMessage } from "../lib/api";
import { useToast } from "../context/ToastContext";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [token, setToken] = useState(searchParams.get("token") || "");
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!token.trim()) {
      setError("This reset link is missing its token. Please request a new link.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Those passwords don't match.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post("/auth/reset-password", { token: token.trim(), password: form.password });
      toast.success(data.message);
      navigate("/login", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "This reset link is invalid or has expired."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Choose a new password"
      title="A fresh"
      accent="start."
      description="Pick something memorable but strong. You'll use it to sign in from now on."
      image="/images/bunny.jpg"
      footer={
        <>
          Need a new link?{" "}
          <Link to="/forgot-password" className="font-bold text-gold-700 hover:text-gold-600">Request another</Link>
        </>
      }
    >
      {error && (
        <div role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12px] font-semibold text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={submit} className="space-y-4">
        {!searchParams.get("token") && (
          <div>
            <label htmlFor="token" className="label">Reset token</label>
            <div className="relative">
              <KeyRound className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <input id="token" required value={token} onChange={(e) => setToken(e.target.value)} placeholder="Paste the token from your email" className="input pl-11" />
            </div>
          </div>
        )}
        <div>
          <label htmlFor="password" className="label">New password</label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="At least 6 characters"
              autoComplete="new-password"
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
        <div>
          <label htmlFor="confirmPassword" className="label">Confirm new password</label>
          <input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            required
            value={form.confirmPassword}
            onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
            placeholder="Type it once more"
            autoComplete="new-password"
            className="input input-lg"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-gold w-full py-3.5">
          {loading ? "Resetting password…" : "Reset password"}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>
    </AuthShell>
  );
}
