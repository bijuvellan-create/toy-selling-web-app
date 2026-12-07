import { useState } from "react";
import { ArrowRight, Mail, Sparkles } from "lucide-react";
import api from "../lib/api";
import { getErrorMessage } from "../lib/api";
import { useToast } from "../context/ToastContext";

export default function Newsletter({ compact = false }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const toast = useToast();

  const submit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const { data } = await api.post("/newsletter", { email });
      toast.success(data.message);
      setDone(true);
      setEmail("");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (compact) {
    return (
      <form onSubmit={submit} className="mt-4">
        <div className="flex items-center gap-1 rounded-full border border-cream/20 bg-white/5 p-1.5 pl-4">
          <Mail className="h-4 w-4 shrink-0 text-cream/50" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address"
            aria-label="Email address for newsletter"
            className="min-w-0 flex-1 bg-transparent px-2 py-1.5 text-xs text-cream placeholder:text-cream/40 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-400 text-navy-950 transition hover:bg-gold-300 disabled:opacity-60"
            aria-label="Subscribe"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <p className="mt-2 text-[10px] text-cream/40">
          {done ? "You're on the list. Welcome to the nest!" : "Playful updates, new arrivals and occasional surprises."}
        </p>
      </form>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-[30px] bg-navy-900 p-6 sm:p-10 lg:p-14">
      <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-gold-400/10 blur-2xl" />
      <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-sky/10 blur-2xl" />
      <div className="relative grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="eyebrow mb-3 text-gold-300">
            <Sparkles className="mr-2 inline h-3.5 w-3.5" />
            Join the nest
          </p>
          <h2 className="text-balance text-3xl leading-tight text-cream sm:text-[38px]">
            A little joy, <em className="font-light italic text-gold-300">delivered.</em>
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-cream/60">
            Be first to hear about new toys, thoughtful play ideas and members-only offers. No noise, just the good stuff.
          </p>
        </div>
        <form onSubmit={submit} className="w-full">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                aria-label="Email address for newsletter"
                className="w-full rounded-full border border-white/10 bg-white px-4 py-3.5 pl-11 text-sm text-navy-900 outline-none placeholder:text-navy-400 focus:border-gold-400 focus:ring-4 focus:ring-gold-400/20"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-gold shrink-0 justify-center">
              {loading ? "Joining..." : done ? "Subscribed!" : "Subscribe"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-3 text-[11px] text-cream/40">
            {done
              ? "You're in! Watch your inbox for a little play inspiration."
              : "By subscribing you agree to our privacy policy. Unsubscribe anytime."}
          </p>
        </form>
      </div>
    </div>
  );
}
