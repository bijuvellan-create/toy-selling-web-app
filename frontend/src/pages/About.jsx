import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Heart,
  HeartHandshake,
  Leaf,
  PackageCheck,
  Recycle,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import PageHero from "../components/PageHero";
import SectionHeading from "../components/SectionHeading";
import Newsletter from "../components/Newsletter";

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Safety, without compromise",
    text: "Every toy is checked against child-safety standards, with non-toxic finishes and secure fittings. If we wouldn't give it to our own kids, it doesn't make the shelf.",
  },
  {
    icon: Heart,
    title: "Chosen with care",
    text: "We're a small team of parents and play nerds. Every product is played with, talked about and often argued over before it earns a place in the nest.",
  },
  {
    icon: Leaf,
    title: "Kinder to the planet",
    text: "FSC-certified wood, recycled fibres and plastic-light packaging. We choose materials that tread a little lighter, wherever we can.",
  },
  {
    icon: Users,
    title: "Made by people we know",
    text: "We partner with independent makers and small workshops, many of whom we've visited. Fair work and honest craft come first.",
  },
];

const MILESTONES = [
  { year: "2019", title: "A kitchen-table start", text: "Two parents, one spreadsheet and a stubborn belief that toy shopping could feel more thoughtful." },
  { year: "2021", title: "The first 1,000 families", text: "Word of mouth kept the nest growing. We opened our little Bengaluru studio and packed every parcel by hand." },
  { year: "2023", title: "Play-testing, properly", text: "We set up a play panel of 40 families to test durability, delight and whether toys actually get played with." },
  { year: "2025", title: "12,000 families strong", text: "Same small team, same fussy standards, now sending joy to doorsteps across India." },
];

export default function About() {
  return (
    <div>
      <PageHero
        eyebrow="Our story"
        title="Small toys."
        accent="Big dreams."
        description="PlayNest began with a simple question: why is it so hard to find toys that are beautiful, safe, genuinely fun and made to last? We decided to build the answer."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "About" }]}
      >
        <Link to="/shop" className="btn-gold">
          Explore the collection <ArrowRight className="h-4 w-4" />
        </Link>
      </PageHero>

      {/* INTRO */}
      <section className="section">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-16">
            <div className="relative">
              <div className="overflow-hidden rounded-[32px]">
                <img
                  src="/images/playroom.jpg"
                  alt="A warm, thoughtfully designed playroom with wooden toys"
                  className="aspect-[4/3] w-full object-cover"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = "/images/hero.jpg";
                  }}
                />
              </div>
              <div className="absolute -bottom-6 -right-3 w-52 rounded-3xl border border-navy-900/[0.07] bg-white p-5 shadow-lift sm:right-6">
                <p className="font-display text-4xl font-light text-navy-900">12k+</p>
                <p className="mt-1 text-[10.5px] font-bold uppercase tracking-[0.16em] text-navy-400">Happy families</p>
                <div className="mt-2 flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="h-3 w-3 fill-gold-400 text-gold-400" />
                  ))}
                  <span className="ml-1 text-[10px] font-bold text-navy-500">4.9</span>
                </div>
              </div>
              <div className="absolute -left-3 top-6 hidden rounded-2xl bg-gold-400 px-4 py-2 font-script text-xl text-navy-950 shadow-soft sm:block">
                Play. Learn. Grow.
              </div>
            </div>

            <div>
              <p className="eyebrow text-gold-600">Who we are</p>
              <h2 className="mt-3 text-balance text-3xl leading-tight text-navy-900 sm:text-4xl lg:text-[44px]">
                A toy shop run by people who <em className="font-light italic text-gold-500">still play.</em>
              </h2>
              <div className="mt-5 space-y-4 text-[13.5px] leading-[1.85] text-navy-600">
                <p>
                  PlayNest started in 2019 around a kitchen table in Bengaluru. We were new parents, overwhelmed by
                  aisles of plastic and screens, looking for the kind of toys we remembered: wooden, tactile, open-ended
                  and made to be handed down.
                </p>
                <p>
                  So we made a shortlist. Then we tested it. Then we asked our friends' kids to destroy it. The toys
                  that survived — and that kept getting picked up weeks later — became our first collection. Today, the
                  process is the same, just with more toys and a lot more tiny critics.
                </p>
                <p className="border-l-2 border-gold-400 pl-4 font-display text-[17px] font-light italic leading-relaxed text-navy-800">
                  “Fewer, better toys. The kind that get played with, repaired, remembered and passed on.”
                </p>
              </div>
              <div className="mt-7 flex flex-wrap gap-2">
                {["Parent-founded", "Play-tested", "Small-batch makers", "Safety-first"].map((tag) => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-y border-navy-900/[0.06] bg-sand">
        <div className="container-x grid grid-cols-2 gap-6 py-10 sm:grid-cols-4 sm:py-12">
          {[
            { value: "12K+", label: "Families served" },
            { value: "25K+", label: "Toys delivered" },
            { value: "40", label: "Families on our play panel" },
            { value: "100%", label: "Safety tested" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-display text-4xl font-light text-navy-900 sm:text-5xl">{stat.value}</p>
              <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-navy-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* VALUES */}
      <section className="section">
        <div className="container-x">
          <SectionHeading
            eyebrow="What we stand for"
            title="The rules we"
            accent="play by."
            description="Four promises that guide every toy we choose, every parcel we pack and every decision we make."
            align="center"
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, text }, i) => (
              <div
                key={title}
                className={`rounded-3xl border border-navy-900/[0.07] p-6 transition hover:-translate-y-1 hover:shadow-card ${
                  i === 0 ? "bg-navy-900 text-cream" : "bg-white"
                }`}
              >
                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${i === 0 ? "bg-gold-400 text-navy-950" : "bg-sand text-gold-700"}`}>
                  <Icon className="h-5 w-5" strokeWidth={1.6} />
                </span>
                <h3 className={`mt-4 text-lg font-semibold ${i === 0 ? "text-cream" : "text-navy-900"}`}>{title}</h3>
                <p className={`mt-2 text-[12px] leading-relaxed ${i === 0 ? "text-cream/60" : "text-navy-500"}`}>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MILESTONES */}
      <section className="section border-y border-navy-900/[0.06] bg-[#F6EFE3]">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <p className="eyebrow text-gold-600">How we grew</p>
              <h2 className="mt-3 text-balance text-3xl leading-tight text-navy-900 sm:text-4xl">
                A slow, careful <em className="font-light italic text-gold-500">kind of growth.</em>
              </h2>
              <p className="mt-4 text-[13px] leading-relaxed text-navy-500">
                We've never chased the fastest route. We'd rather get the toys right, know our makers by name and keep
                the team small enough to care about every parcel.
              </p>
              <div className="mt-6 flex items-center gap-3 rounded-2xl bg-white p-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-100 text-gold-700">
                  <HeartHandshake className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[12px] font-bold text-navy-900">Independent & family-run</p>
                  <p className="text-[10.5px] text-navy-400">No investors. No shortcuts. Just better toys.</p>
                </div>
              </div>
            </div>

            <ol className="relative space-y-7 border-l border-navy-900/10 pl-7">
              {MILESTONES.map((m) => (
                <li key={m.year} className="relative">
                  <span className="absolute -left-[35px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-gold-400 bg-cream">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
                  </span>
                  <p className="font-display text-2xl italic text-gold-600">{m.year}</p>
                  <h3 className="mt-1 text-[15px] font-semibold text-navy-900">{m.title}</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-navy-500">{m.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* PROMISES */}
      <section className="section">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[36px] bg-navy-950 text-cream">
            <div className="absolute inset-0">
              <img
                src="/images/hero.jpg"
                alt=""
                className="h-full w-full object-cover opacity-30"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/90 to-navy-950/50" />
            </div>
            <div className="relative grid gap-8 p-7 sm:p-12 lg:grid-cols-[1fr_1fr] lg:p-16">
              <div>
                <p className="eyebrow text-gold-300">Our promise</p>
                <h2 className="mt-3 text-balance text-3xl font-light leading-tight text-cream sm:text-4xl lg:text-[44px]">
                  If it isn't good enough for our own kids, <em className="italic text-gold-400">it isn't good enough.</em>
                </h2>
                <p className="mt-4 max-w-md text-[13px] leading-relaxed text-cream/60">
                  That's the whole philosophy. It means we say no to a lot of products, test the ones we love to
                  destruction, and stand behind everything that reaches your doorstep.
                </p>
                <Link to="/contact" className="btn-gold mt-6">
                  Talk to our team <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:content-center">
                {[
                  { icon: ShieldCheck, text: "Non-toxic, child-safe materials" },
                  { icon: PackageCheck, text: "Packed by hand with care" },
                  { icon: Recycle, text: "Plastic-light, recyclable packaging" },
                  { icon: BadgeCheck, text: "7-day easy returns, no fuss" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-3 rounded-2xl border border-cream/10 bg-white/5 p-4 backdrop-blur-sm">
                    <Icon className="h-5 w-5 shrink-0 text-gold-300" />
                    <p className="text-[11.5px] font-semibold leading-snug text-cream/85">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16 md:pb-24">
        <div className="container-x">
          <Newsletter />
        </div>
      </section>
    </div>
  );
}
