export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "popular", label: "Most popular" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "name", label: "Name A-Z" },
];

export const ORDER_STATUSES = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"];
export const REQUIREMENT_STATUSES = ["New", "Contacted", "In Progress", "Completed", "Rejected"];
export const MESSAGE_STATUSES = ["new", "read", "replied", "archived"];

export const CATEGORY_ICONS = {
  "soft-toys": "🧸",
  "educational-toys": "🧩",
  "action-figures": "🦸",
  "building-blocks": "🧱",
  "remote-control-cars": "🏎️",
  "baby-toys": "🍼",
  "outdoor-toys": "🪁",
  "musical-toys": "🎵",
};

export const DEFAULT_CATEGORIES = [
  { name: "Soft Toys", slug: "soft-toys", tagline: "Huggable friends", icon: "🧸", image: "/images/bear.jpg", color: "#F3E7D7" },
  { name: "Educational Toys", slug: "educational-toys", tagline: "Learn through play", icon: "🧩", image: "/images/stacker.jpg", color: "#E6EFE4" },
  { name: "Action Figures", slug: "action-figures", tagline: "Heroes & adventures", icon: "🦸", image: "/images/hero-figure.jpg", color: "#DEE7F3" },
  { name: "Building Blocks", slug: "building-blocks", tagline: "Build big ideas", icon: "🧱", image: "/images/blocks.jpg", color: "#F6E8C9" },
  { name: "Remote Control Cars", slug: "remote-control-cars", tagline: "Adventure awaits", icon: "🏎️", image: "/images/car.jpg", color: "#F4DDDD" },
  { name: "Baby Toys", slug: "baby-toys", tagline: "Gentle first steps", icon: "🍼", image: "/images/baby-toys.jpg", color: "#EFE8F6" },
  { name: "Outdoor Toys", slug: "outdoor-toys", tagline: "Sunshine & play", icon: "🪁", image: "/images/kite.jpg", color: "#E1F0EC" },
  { name: "Musical Toys", slug: "musical-toys", tagline: "Little melodies", icon: "🎵", image: "/images/xylophone.jpg", color: "#F8E9D1" },
];

export const TESTIMONIALS = [
  {
    quote:
      "The teddy is even softer than it looks online. My daughter hasn't let go of it since the box arrived - and the gift wrapping was beautiful.",
    name: "Ananya S.",
    role: "Mum of a 3-year-old",
    city: "Bengaluru",
    rating: 5,
  },
  {
    quote:
      "I love that every toy comes with a thoughtful safety note. The wooden stacker has survived two toddlers and still looks brand new.",
    name: "Rohit M.",
    role: "Dad of twins",
    city: "Pune",
    rating: 5,
  },
  {
    quote:
      "Ordered a custom dollhouse for my niece. The team called me to get the details right and delivered ahead of schedule. Truly special.",
    name: "Sneha K.",
    role: "Delighted aunt",
    city: "Mumbai",
    rating: 5,
  },
];

export const WHY_PLAYNEST = [
  {
    icon: "shield",
    title: "Premium quality",
    description: "Every toy is tested, safety-checked and built to be loved for years.",
  },
  {
    icon: "leaf",
    title: "Eco-friendly choices",
    description: "FSC wood, recycled fabrics and plastic-free packaging wherever we can.",
  },
  {
    icon: "heart",
    title: "Loved by kids",
    description: "Curated with parents and play-tested by the toughest critics we know.",
  },
  {
    icon: "headphones",
    title: "Real human support",
    description: "Questions about a toy? Our team replies within one business day.",
  },
];

export const PAYMENT_METHODS = [
  { value: "razorpay", title: "Pay online", description: "UPI, credit card, debit card or net banking", icon: "card" },
  { value: "cod", title: "Cash on Delivery", description: "Pay when your toys arrive at your door", icon: "cash" },
];
