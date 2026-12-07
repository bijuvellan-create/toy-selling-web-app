import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";
import AuthShell from "../components/AuthShell";
import api, { getErrorMessage } from "../lib/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/forgot-password", { email: email.trim() });
      setResult(data);
    } catch (err) {
      setError(getErrorMessage(err, "Could not start the reset. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Password help"
      title="Let's get you"
      accent="back in."
      description="Enter the email linked to your PlayNest account and we'll create a secure reset link."
      image="/images/playroom.jpg"
      footer={
        <>
          Remembered it?{" "}
          <Link to="/login" className="font-bold text-gold-700 hover:text-gold-600">Back to sign in</Link>
        </>
      }
    >
      {result ? (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-5">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          <h2 className="mt-3 text-xl text-navy-900">Check your inbox</h2>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-navy-600">{result.message}</p>

          {result.resetToken && (
            <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Development mode</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-amber-800">
                No email provider is connected in this demo, so here is your reset link. It expires in 30 minutes.
              </p>
              <Link
                to={`/reset-password?token=${result.resetToken}`}
                className="btn-gold btn-sm mt-3 w-full"
              >
                Open reset link <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          <p className="mt-4 text-[11px] text-navy-500">
            Didn't get it? Check spam, or{" "}
            <button type="button" onClick={() => setResult(null)} className="font-bold text-gold-700 hover:text-gold-600">
              try another email
            </button>.
          </p>
        </div>
      ) : (
        <>
          {error && (
            <div role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12px] font-semibold text-rose-700">
              {error}
            </div>
          )}
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="email" className="label">Email address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="input input-lg pl-11"
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-gold w-full py-3.5">
              {loading ? "Creating reset link…" : "Send reset link"}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
          <p className="mt-4 text-[11px] leading-relaxed text-navy-400">
            For security, we always show the same message whether or not an account exists for that email.
          </p>
        </>
      )}
    </AuthShell>
  );
}
