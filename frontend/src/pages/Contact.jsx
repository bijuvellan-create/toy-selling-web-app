import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Sparkles,
  Wand2,
} from "lucide-react";
import PageHero from "../components/PageHero";
import api, { getErrorMessage } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { DEFAULT_CATEGORIES } from "../lib/constants";

const FAQS = [
  {
    q: "How long does delivery take?",
    a: "Orders are dispatched within 1–2 business days. Metro cities usually arrive in 2–4 days, and the rest of India in 4–7 days. You'll get tracking details as soon as your parcel leaves our studio.",
  },
  {
    q: "Can I return a toy if it isn't right?",
    a: "Yes — we offer easy 7-day returns on unused toys in their original packaging. Just write to hello@playnest.in with your order number and we'll arrange the rest.",
  },
  {
    q: "Are your toys safe for very young children?",
    a: "Every toy is checked against child-safety standards and we list a recommended age on each product. For children under 3, always check the age guide and supervise play with small parts.",
  },
  {
    q: "Do you take special or bulk requests?",
    a: "We love them. Use the special request form on this page for a specific toy, a gift hamper, a birthday set or a bulk order — our team will reply within one business day.",
  },
  {
    q: "Do you ship outside India?",
    a: "Not yet. We currently deliver across India only, but international shipping is on our roadmap. Join the newsletter and we'll let you know when it launches.",
  },
];

const CONTACT_CARDS = [
  { icon: Mail, label: "Email us", value: "hello@playnest.in", href: "mailto:hello@playnest.in", note: "We reply within one business day" },
  { icon: Phone, label: "Call the nest", value: "+91 98765 43210", href: "tel:+919876543210", note: "Mon–Sat, 10am–6pm IST" },
  { icon: MapPin, label: "Visit the studio", value: "12 Toy Lane, Koramangala, Bengaluru 560034", href: null, note: "By appointment, Tuesdays & Thursdays" },
];

export default function Contact() {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") === "request" ? "request" : "message";
  const [openFaq, setOpenFaq] = useState(0);

  const [contact, setContact] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    subject: "",
    message: "",
  });
  const [contactBusy, setContactBusy] = useState(false);
  const [contactError, setContactError] = useState("");
  const [contactDone, setContactDone] = useState("");

  const [request, setRequest] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    requestedProduct: "",
    category: "Any category",
    requirements: "",
    budget: "",
    preferredDeliveryDate: "",
  });
  const [requestBusy, setRequestBusy] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [requestDone, setRequestDone] = useState("");

  useEffect(() => {
    if (user) {
      setContact((prev) => ({
        ...prev,
        name: prev.name || user.name || "",
        email: prev.email || user.email || "",
        phone: prev.phone || user.phone || "",
      }));
      setRequest((prev) => ({
        ...prev,
        name: prev.name || user.name || "",
        email: prev.email || user.email || "",
        phone: prev.phone || user.phone || "",
      }));
    }
  }, [user]);

  const switchTab = (next) => {
    if (next === "request") setSearchParams({ tab: "request" }, { replace: true });
    else setSearchParams({}, { replace: true });
  };

  const submitContact = async (e) => {
    e.preventDefault();
    setContactError("");
    setContactBusy(true);
    try {
      const { data } = await api.post("/contact", contact);
      toast.success(data.message);
      setContactDone(data.message);
      setContact((prev) => ({ ...prev, subject: "", message: "" }));
    } catch (err) {
      setContactError(getErrorMessage(err, "Your message couldn't be sent. Please try again."));
    } finally {
      setContactBusy(false);
    }
  };

  const submitRequest = async (e) => {
    e.preventDefault();
    setRequestError("");
    setRequestBusy(true);
    try {
      const { data } = await api.post("/requirements", {
        ...request,
        budget: request.budget ? Number(request.budget) : 0,
        preferredDeliveryDate: request.preferredDeliveryDate || undefined,
      });
      toast.success(data.message);
      setRequestDone(data.message);
      setRequest((prev) => ({ ...prev, requestedProduct: "", requirements: "", budget: "", preferredDeliveryDate: "" }));
    } catch (err) {
      setRequestError(getErrorMessage(err, "Your request couldn't be sent. Please try again."));
    } finally {
      setRequestBusy(false);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="We're here to help"
        title="Say hello to"
        accent="the nest."
        description="Questions about a toy, an order, a gift or something special you have in mind? We're real humans who love a good toy question."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Contact" }]}
      >
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => switchTab("message")} className={`btn btn-sm ${tab === "message" ? "bg-cream text-navy-900" : "border border-cream/25 text-cream hover:bg-white/10"}`}>
            <MessageSquare className="h-3.5 w-3.5" /> Send a message
          </button>
          <button type="button" onClick={() => switchTab("request")} className={`btn btn-sm ${tab === "request" ? "bg-gold-400 text-navy-950" : "border border-cream/25 text-cream hover:bg-white/10"}`}>
            <Wand2 className="h-3.5 w-3.5" /> Special toy request
          </button>
        </div>
      </PageHero>

      <section className="section">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-9">
            {/* FORM CARD */}
            <div className="rounded-[30px] border border-navy-900/[0.08] bg-white p-5 sm:p-7">
              <div className="flex gap-1 rounded-full bg-sand p-1.5">
                <button
                  type="button"
                  onClick={() => switchTab("message")}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-[11.5px] font-bold transition ${
                    tab === "message" ? "bg-white text-navy-900 shadow-sm" : "text-navy-500 hover:text-navy-800"
                  }`}
                >
                  <MessageSquare className="h-3.5 w-3.5" /> General enquiry
                </button>
                <button
                  type="button"
                  onClick={() => switchTab("request")}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-[11.5px] font-bold transition ${
                    tab === "request" ? "bg-white text-navy-900 shadow-sm" : "text-navy-500 hover:text-navy-800"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" /> Special request
                </button>
              </div>

              {tab === "message" ? (
                <div className="mt-6">
                  {contactDone ? (
                    <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-6 text-center">
                      <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                      <h3 className="mt-3 text-2xl text-navy-900">Message received</h3>
                      <p className="mt-2 text-[12.5px] leading-relaxed text-navy-600">{contactDone}</p>
                      <button type="button" onClick={() => setContactDone("")} className="btn-outline btn-sm mt-5">
                        Send another message
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={submitContact}>
                      <h2 className="text-2xl text-navy-900">Send us a note</h2>
                      <p className="mt-1 text-[12px] text-navy-500">Fill in the details and we'll get back to you within one business day.</p>

                      {contactError && (
                        <div role="alert" className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12px] font-semibold text-rose-700">
                          {contactError}
                        </div>
                      )}

                      <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="c-name" className="label">Your name</label>
                          <input id="c-name" required value={contact.name} onChange={(e) => setContact((p) => ({ ...p, name: e.target.value }))} className="input" placeholder="Aarav Sharma" />
                        </div>
                        <div>
                          <label htmlFor="c-email" className="label">Email address</label>
                          <input id="c-email" type="email" required value={contact.email} onChange={(e) => setContact((p) => ({ ...p, email: e.target.value }))} className="input" placeholder="you@example.com" />
                        </div>
                        <div>
                          <label htmlFor="c-phone" className="label">Phone <span className="normal-case tracking-normal text-navy-300">(optional)</span></label>
                          <input id="c-phone" value={contact.phone} onChange={(e) => setContact((p) => ({ ...p, phone: e.target.value }))} className="input" placeholder="98765 43210" />
                        </div>
                        <div>
                          <label htmlFor="c-subject" className="label">Subject</label>
                          <input id="c-subject" required value={contact.subject} onChange={(e) => setContact((p) => ({ ...p, subject: e.target.value }))} className="input" placeholder="Order, product or just hello" />
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="c-message" className="label">Your message</label>
                          <textarea id="c-message" required minLength={10} rows={5} value={contact.message} onChange={(e) => setContact((p) => ({ ...p, message: e.target.value }))} className="input resize-none" placeholder="Tell us what's on your mind..." />
                        </div>
                      </div>

                      <button type="submit" disabled={contactBusy} className="btn-gold mt-4 w-full py-3.5 sm:w-auto">
                        {contactBusy ? "Sending…" : "Send message"}
                        {!contactBusy && <Send className="h-4 w-4" />}
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <div className="mt-6">
                  {requestDone ? (
                    <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-6 text-center">
                      <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                      <h3 className="mt-3 text-2xl text-navy-900">Request received</h3>
                      <p className="mt-2 text-[12.5px] leading-relaxed text-navy-600">{requestDone}</p>
                      <button type="button" onClick={() => setRequestDone("")} className="btn-outline btn-sm mt-5">
                        Make another request
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={submitRequest}>
                      <h2 className="text-2xl text-navy-900">Tell us what you're looking for</h2>
                      <p className="mt-1 text-[12px] text-navy-500">
                        A specific toy, a gift hamper, a bulk order or something one-of-a-kind — our toy team will help track it down.
                      </p>

                      {requestError && (
                        <div role="alert" className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12px] font-semibold text-rose-700">
                          {requestError}
                        </div>
                      )}

                      <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="r-name" className="label">Your name</label>
                          <input id="r-name" required value={request.name} onChange={(e) => setRequest((p) => ({ ...p, name: e.target.value }))} className="input" placeholder="Aarav Sharma" />
                        </div>
                        <div>
                          <label htmlFor="r-email" className="label">Email address</label>
                          <input id="r-email" type="email" required value={request.email} onChange={(e) => setRequest((p) => ({ ...p, email: e.target.value }))} className="input" placeholder="you@example.com" />
                        </div>
                        <div>
                          <label htmlFor="r-phone" className="label">Phone number</label>
                          <input id="r-phone" required value={request.phone} onChange={(e) => setRequest((p) => ({ ...p, phone: e.target.value }))} className="input" placeholder="98765 43210" />
                        </div>
                        <div>
                          <label htmlFor="r-product" className="label">What are you looking for?</label>
                          <input id="r-product" required value={request.requestedProduct} onChange={(e) => setRequest((p) => ({ ...p, requestedProduct: e.target.value }))} className="input" placeholder="e.g. wooden dollhouse" />
                        </div>
                        <div>
                          <label htmlFor="r-category" className="label">Category</label>
                          <select id="r-category" value={request.category} onChange={(e) => setRequest((p) => ({ ...p, category: e.target.value }))} className="input">
                            <option>Any category</option>
                            {DEFAULT_CATEGORIES.map((c) => (
                              <option key={c.slug} value={c.name}>{c.name}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor="r-budget" className="label">Budget <span className="normal-case tracking-normal text-navy-300">(optional)</span></label>
                          <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-navy-400">₹</span>
                            <input id="r-budget" type="number" min="0" value={request.budget} onChange={(e) => setRequest((p) => ({ ...p, budget: e.target.value }))} className="input pl-7" placeholder="2500" />
                          </div>
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="r-date" className="label">Needed by <span className="normal-case tracking-normal text-navy-300">(optional)</span></label>
                          <input id="r-date" type="date" value={request.preferredDeliveryDate} onChange={(e) => setRequest((p) => ({ ...p, preferredDeliveryDate: e.target.value }))} className="input" />
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="r-details" className="label">Tell us more</label>
                          <textarea id="r-details" required minLength={10} rows={4} value={request.requirements} onChange={(e) => setRequest((p) => ({ ...p, requirements: e.target.value }))} className="input resize-none" placeholder="Age of the child, interests, colours, quantity, any details that help..." />
                        </div>
                      </div>

                      <button type="submit" disabled={requestBusy} className="btn-gold mt-4 w-full py-3.5 sm:w-auto">
                        {requestBusy ? "Sending request…" : "Send my request"}
                        {!requestBusy && <Wand2 className="h-4 w-4" />}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* SIDE */}
            <div className="space-y-3.5">
              {CONTACT_CARDS.map(({ icon: Icon, label, value, href, note }) => (
                <div key={label} className="flex gap-3.5 rounded-3xl border border-navy-900/[0.07] bg-white p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sand text-gold-700">
                    <Icon className="h-4.5 w-4.5" strokeWidth={1.7} />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-navy-400">{label}</p>
                    {href ? (
                      <a href={href} className="mt-0.5 block text-[13px] font-bold text-navy-900 hover:text-gold-700">{value}</a>
                    ) : (
                      <p className="mt-0.5 text-[13px] font-bold leading-snug text-navy-900">{value}</p>
                    )}
                    <p className="mt-1 text-[10.5px] text-navy-400">{note}</p>
                  </div>
                </div>
              ))}

              <div className="rounded-3xl bg-navy-900 p-5 text-cream">
                <p className="eyebrow text-gold-300">Studio hours</p>
                <div className="mt-3 space-y-2 text-[12px]">
                  <div className="flex items-center justify-between border-b border-cream/10 pb-2">
                    <span className="text-cream/60">Monday – Friday</span>
                    <span className="font-semibold text-cream">10am – 6pm</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-cream/10 pb-2">
                    <span className="text-cream/60">Saturday</span>
                    <span className="font-semibold text-cream">10am – 2pm</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-cream/60">Sunday</span>
                    <span className="font-semibold text-gold-300">Playing</span>
                  </div>
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-[10.5px] text-cream/45">
                  <Clock className="h-3.5 w-3.5" /> All times IST · Replies within one business day
                </p>
                <p className="mt-3 flex items-start gap-1.5 text-[10.5px] leading-relaxed text-cream/45">
                  <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-400" />
                  Urgent order issue? Include your order number and mark the subject "Order help" so we can prioritise it.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-navy-900/[0.06] bg-[#F6EFE3] py-14 md:py-20">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-14">
            <div>
              <p className="eyebrow text-gold-600">Quick answers</p>
              <h2 className="mt-3 text-balance text-3xl text-navy-900 sm:text-4xl">
                Questions, <em className="font-light italic text-gold-500">answered.</em>
              </h2>
              <p className="mt-3 max-w-xs text-[12.5px] leading-relaxed text-navy-500">
                The things families ask us most. Still curious? Send a note — we love the tricky ones.
              </p>
            </div>
            <div className="divide-y divide-navy-900/[0.08] border-y border-navy-900/[0.08]">
              {FAQS.map((faq, i) => (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left"
                    aria-expanded={openFaq === i}
                  >
                    <span className="text-[13.5px] font-bold text-navy-900">{faq.q}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-navy-400 transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                  </button>
                  {openFaq === i && <p className="pb-4 pr-8 text-[12.5px] leading-relaxed text-navy-500">{faq.a}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
