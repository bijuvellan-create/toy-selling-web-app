import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  BadgeCheck,
  ChevronRight,
  Heart,
  Leaf,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  ZoomIn,
} from "lucide-react";
import api, { getErrorMessage, resolveImage } from "../lib/api";
import { inr, formatDate } from "../lib/format";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useToast } from "../context/ToastContext";
import RatingStars from "../components/RatingStars";
import ProductCard from "../components/ProductCard";
import { PageLoader, SkeletonLine, EmptyState } from "../components/Loaders";
import SectionHeading from "../components/SectionHeading";

const TABS = [
  { key: "description", label: "The details" },
  { key: "specs", label: "Specifications" },
  { key: "reviews", label: "Reviews" },
];

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { has, toggle } = useWishlist();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState("description");
  const [adding, setAdding] = useState(false);
  const [buying, setBuying] = useState(false);
  const [zoom, setZoom] = useState({ active: false, x: 50, y: 50 });
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get(`/products/${slug}`);
      setProduct(data.product);
      setReviews(data.reviews || []);
      setRelated(data.related || []);
      setActiveImage(0);
      setQuantity(1);
    } catch (err) {
      setError(getErrorMessage(err, "This toy could not be found."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    if (product) document.title = `${product.name} · PlayNest`;
    return () => {
      document.title = "PlayNest - Small Toys. Big Dreams.";
    };
  }, [product]);

  const finalPrice = product?.finalPrice ?? product?.discountPrice ?? product?.price ?? 0;
  const hasDiscount = product && product.price > finalPrice;
  const discountPercent = hasDiscount ? Math.round(((product.price - finalPrice) / product.price) * 100) : 0;
  const outOfStock = product && product.stock <= 0;
  const maxQty = Math.min(product?.stock || 0, 10);
  const saved = product ? has(product._id) : false;
  const images = product?.images?.length ? product.images : ["/images/placeholder.svg"];

  const ratingBreakdown = useMemo(() => {
    const buckets = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: reviews.filter((r) => r.rating === star).length,
    }));
    return buckets.map((b) => ({
      ...b,
      percent: reviews.length ? Math.round((b.count / reviews.length) * 100) : 0,
    }));
  }, [reviews]);

  const handleAdd = async () => {
    if (!product || outOfStock) return;
    setAdding(true);
    try {
      await addToCart(product, quantity);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not add this toy to your cart"));
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!product || outOfStock) return;
    setBuying(true);
    try {
      await addToCart(product, quantity);
      navigate(user ? "/checkout" : "/login?redirect=/checkout");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not start checkout"));
    } finally {
      setBuying(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) {
      toast.error("Please write a short review");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post(`/products/${product._id}/reviews`, reviewForm);
      toast.success(data.message);
      setReviewForm({ rating: 5, comment: "" });
      const res = await api.get(`/products/${slug}`);
      setProduct(res.data.product);
      setReviews(res.data.reviews || []);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not post your review"));
    } finally {
      setSubmitting(false);
    }
  };

  const deleteReview = async (reviewId) => {
    try {
      await api.delete(`/products/${product._id}/reviews/${reviewId}`);
      toast.info("Review removed");
      const res = await api.get(`/products/${slug}`);
      setProduct(res.data.product);
      setReviews(res.data.reviews || []);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not remove this review"));
    }
  };

  if (loading) return <PageLoader label="Unpacking this toy..." />;

  if (error || !product) {
    return (
      <div className="container-x py-16">
        <EmptyState
          title="This toy is hiding"
          description={error || "We couldn't find the toy you were looking for."}
          actionLabel="Back to the shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const myReview = reviews.find((r) => r.user === user?._id);

  return (
    <div className="bg-cream">
      <div className="border-b border-navy-900/[0.06] bg-white/70">
        <div className="container-x flex flex-wrap items-center gap-1.5 py-4 text-[11px] text-navy-400">
          <Link to="/" className="hover:text-navy-800">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/shop" className="hover:text-navy-800">Shop</Link>
          {product.category?.name && (
            <>
              <ChevronRight className="h-3 w-3" />
              <Link to={`/shop?category=${product.category.slug}`} className="hover:text-navy-800">{product.category.name}</Link>
            </>
          )}
          <ChevronRight className="h-3 w-3" />
          <span className="truncate font-semibold text-navy-700">{product.name}</span>
        </div>
      </div>

      <section className="py-8 lg:py-12">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            {/* GALLERY */}
            <div>
              <div
                className="relative aspect-square overflow-hidden rounded-[28px] border border-navy-900/[0.06] bg-sand"
                onMouseEnter={() => setZoom((z) => ({ ...z, active: true }))}
                onMouseLeave={() => setZoom((z) => ({ ...z, active: false }))}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setZoom({
                    active: true,
                    x: ((e.clientX - rect.left) / rect.width) * 100,
                    y: ((e.clientY - rect.top) / rect.height) * 100,
                  });
                }}
              >
                <img
                  src={resolveImage(images[activeImage])}
                  alt={product.name}
                  className="h-full w-full object-cover transition-transform duration-200 ease-out"
                  style={{
                    transform: zoom.active ? "scale(1.9)" : "scale(1)",
                    transformOrigin: `${zoom.x}% ${zoom.y}%`,
                  }}
                  onError={(e) => {
                    e.currentTarget.src = "/images/placeholder.svg";
                  }}
                />
                <div className="pointer-events-none absolute left-4 top-4 flex flex-col gap-1.5">
                  {product.isBestSeller && <span className="badge bg-navy-900 text-cream shadow-sm">Bestseller</span>}
                  {hasDiscount && <span className="badge bg-gold-400 text-navy-950 shadow-sm">Save {discountPercent}%</span>}
                </div>
                <span className="pointer-events-none absolute bottom-4 right-4 hidden items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-[10px] font-bold text-navy-600 backdrop-blur lg:flex">
                  <ZoomIn className="h-3.5 w-3.5" /> Hover to zoom
                </span>
              </div>

              {images.length > 1 && (
                <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                  {images.map((image, i) => (
                    <button
                      key={`${image}-${i}`}
                      type="button"
                      onClick={() => setActiveImage(i)}
                      className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                        activeImage === i ? "border-gold-400" : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                      aria-label={`View image ${i + 1}`}
                    >
                      <img src={resolveImage(image)} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-4 grid grid-cols-3 gap-2.5">
                {[
                  { icon: ShieldCheck, text: "Safety tested" },
                  { icon: Truck, text: "Free over ₹999" },
                  { icon: RotateCcw, text: "7-day returns" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex flex-col items-center gap-1.5 rounded-2xl border border-navy-900/[0.06] bg-white px-2 py-3 text-center">
                    <Icon className="h-4 w-4 text-gold-600" strokeWidth={1.7} />
                    <span className="text-[10px] font-bold text-navy-600">{text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* INFO */}
            <div className="lg:pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {product.category?.name && (
                  <Link to={`/shop?category=${product.category.slug}`} className="tag bg-gold-50 text-gold-800 hover:border-gold-300">
                    {product.category.name}
                  </Link>
                )}
                <span className="tag">{product.ageRange || "3+ years"}</span>
                {product.brand && <span className="tag">By {product.brand}</span>}
              </div>

              <h1 className="mt-4 text-balance text-3xl font-normal leading-[1.12] text-navy-900 sm:text-4xl lg:text-[42px]">
                {product.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <RatingStars rating={product.rating || 0} count={product.numReviews} size="md" showValue />
                <button
                  type="button"
                  onClick={() => {
                    setTab("reviews");
                    document.getElementById("product-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="text-[11.5px] font-semibold text-gold-700 hover:text-gold-600"
                >
                  Read reviews
                </button>
              </div>

              <p className="mt-5 text-[13.5px] leading-relaxed text-navy-500">
                {product.shortDescription || product.description}
              </p>

              <div className="mt-6 flex flex-wrap items-end gap-3">
                <span className="text-4xl font-extrabold tracking-tight text-navy-900">{inr(finalPrice)}</span>
                {hasDiscount && (
                  <>
                    <span className="pb-1 text-base font-medium text-navy-400 line-through">{inr(product.price)}</span>
                    <span className="mb-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10.5px] font-bold text-emerald-700">
                      You save {inr(product.price - finalPrice)}
                    </span>
                  </>
                )}
              </div>
              <p className="mt-1 text-[11px] text-navy-400">Inclusive of all taxes · Free shipping on orders over ₹999</p>

              <div className="mt-5 flex items-center gap-2 text-[11.5px] font-semibold">
                {outOfStock ? (
                  <span className="flex items-center gap-1.5 text-rose-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" /> Out of stock
                  </span>
                ) : product.stock <= 5 ? (
                  <span className="flex items-center gap-1.5 text-amber-600">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" /> Only {product.stock} left — selling fast
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-emerald-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> In stock, ready to ship
                  </span>
                )}
                <span className="text-navy-300">·</span>
                <span className="text-navy-400">Ships in 1–2 business days</span>
              </div>

              <div className="mt-6 rounded-3xl border border-navy-900/[0.08] bg-white p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center rounded-full border border-navy-900/15 bg-cream">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="flex h-11 w-11 items-center justify-center rounded-l-full text-navy-600 transition hover:bg-navy-900/5 disabled:opacity-35"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-extrabold text-navy-900">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(maxQty || 1, q + 1))}
                      disabled={outOfStock || quantity >= maxQty}
                      className="flex h-11 w-11 items-center justify-center rounded-r-full text-navy-600 transition hover:bg-navy-900/5 disabled:opacity-35"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={outOfStock || adding}
                    className="btn-navy min-w-[150px] flex-1 py-3.5"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {adding ? "Adding..." : outOfStock ? "Out of stock" : "Add to cart"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      toggle(product._id);
                      toast.info(saved ? "Removed from your wishlist" : "Saved to your wishlist");
                    }}
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition ${
                      saved ? "border-rose-200 bg-rose-50 text-rose-500" : "border-navy-900/15 text-navy-500 hover:border-rose-200 hover:text-rose-500"
                    }`}
                    aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
                  >
                    <Heart className={`h-5 w-5 ${saved ? "fill-current" : ""}`} strokeWidth={1.8} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={outOfStock || buying}
                  className="btn-gold mt-2.5 w-full py-3.5"
                >
                  {buying ? "One moment..." : "Buy it now"}
                </button>
              </div>

              <div className="mt-5 grid gap-2.5 rounded-2xl bg-[#F6EFE3] p-4 text-[11.5px] text-navy-600 sm:grid-cols-2">
                <p className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-gold-600" /> Non-toxic, child-safe materials</p>
                <p className="flex items-center gap-2"><Leaf className="h-4 w-4 shrink-0 text-gold-600" /> Plastic-light packaging</p>
                <p className="flex items-center gap-2"><Truck className="h-4 w-4 shrink-0 text-gold-600" /> Dispatched from Bengaluru</p>
                <p className="flex items-center gap-2"><RotateCcw className="h-4 w-4 shrink-0 text-gold-600" /> Easy 7-day returns</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TABS */}
      <section id="product-tabs" className="scroll-mt-24 border-y border-navy-900/[0.07] bg-white">
        <div className="container-x">
          <div className="flex gap-1 overflow-x-auto border-b border-navy-900/[0.06] pt-2">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`relative shrink-0 px-4 py-4 text-[12.5px] font-bold transition ${
                  tab === t.key ? "text-navy-900" : "text-navy-400 hover:text-navy-700"
                }`}
              >
                {t.label}
                {t.key === "reviews" && <span className="ml-1 text-[10px] text-navy-400">({reviews.length})</span>}
                {tab === t.key && <span className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-gold-400" />}
              </button>
            ))}
          </div>

          <div className="py-8 lg:py-10">
            {tab === "description" && (
              <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
                <div>
                  <h2 className="text-2xl text-navy-900">About this toy</h2>
                  <div className="mt-3 space-y-3 text-[13.5px] leading-[1.85] text-navy-600">
                    {product.description.split("\n").filter(Boolean).map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                  {product.tags?.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {product.tags.map((tag) => (
                        <Link key={tag} to={`/shop?search=${encodeURIComponent(tag)}`} className="tag hover:border-gold-300 hover:bg-gold-50">
                          #{tag}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
                <div className="rounded-3xl bg-cream p-5">
                  <p className="eyebrow text-gold-600">Good to know</p>
                  <dl className="mt-3 space-y-3 text-[12.5px]">
                    {[
                      ["Recommended age", product.ageRange || "3+ years"],
                      ["Brand", product.brand || "PlayNest"],
                      ["SKU", product.sku || "—"],
                      ["Category", product.category?.name || "—"],
                      ["Shipping", "1–2 business days"],
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-3 border-b border-navy-900/[0.06] pb-2.5 last:border-0 last:pb-0">
                        <dt className="text-navy-400">{label}</dt>
                        <dd className="text-right font-semibold text-navy-800">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            )}

            {tab === "specs" && (
              <div className="max-w-2xl">
                <h2 className="text-2xl text-navy-900">Specifications</h2>
                {product.specs?.length ? (
                  <dl className="mt-4 divide-y divide-navy-900/[0.07] rounded-2xl border border-navy-900/[0.07]">
                    {product.specs.map((spec, i) => (
                      <div key={`${spec.label}-${i}`} className="grid grid-cols-[0.9fr_1.1fr] gap-3 px-4 py-3 text-[12.5px]">
                        <dt className="font-semibold text-navy-500">{spec.label}</dt>
                        <dd className="text-navy-800">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="mt-3 text-sm text-navy-500">Full specifications for this toy are coming soon.</p>
                )}
              </div>
            )}

            {tab === "reviews" && (
              <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr]">
                <div>
                  <div className="rounded-3xl bg-cream p-5">
                    <p className="eyebrow text-gold-600">Customer reviews</p>
                    <div className="mt-3 flex items-end gap-3">
                      <p className="font-display text-6xl font-light leading-none text-navy-900">
                        {Number(product.rating || 0).toFixed(1)}
                      </p>
                      <div className="pb-1">
                        <RatingStars rating={product.rating || 0} size="md" />
                        <p className="mt-1 text-[11px] text-navy-500">{reviews.length} verified {reviews.length === 1 ? "review" : "reviews"}</p>
                      </div>
                    </div>
                    <div className="mt-4 space-y-1.5">
                      {ratingBreakdown.map((row) => (
                        <div key={row.star} className="flex items-center gap-2 text-[10.5px]">
                          <span className="w-8 font-semibold text-navy-500">{row.star}★</span>
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-navy-900/[0.07]">
                            <div className="h-full rounded-full bg-gold-400" style={{ width: `${row.percent}%` }} />
                          </div>
                          <span className="w-6 text-right text-navy-400">{row.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 rounded-3xl border border-navy-900/[0.08] bg-white p-5">
                    <h3 className="text-lg text-navy-900">Share your thoughts</h3>
                    {user ? (
                      myReview ? (
                        <p className="mt-2 text-[12.5px] leading-relaxed text-navy-500">
                          Thanks for reviewing this toy! You can remove your review below and add a new one any time.
                        </p>
                      ) : (
                        <form onSubmit={submitReview} className="mt-3">
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                                aria-label={`${star} star${star > 1 ? "s" : ""}`}
                                className="p-0.5"
                              >
                                <Star
                                  className={`h-6 w-6 transition ${
                                    star <= reviewForm.rating ? "fill-gold-400 text-gold-400" : "fill-navy-900/5 text-navy-900/20 hover:text-gold-300"
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                          <textarea
                            rows={4}
                            value={reviewForm.comment}
                            onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                            placeholder="What did your little one think? How does it feel, hold up, get played with?"
                            className="input mt-3 resize-none"
                            maxLength={1200}
                            required
                          />
                          <button type="submit" disabled={submitting} className="btn-gold btn-sm mt-3">
                            {submitting ? "Posting..." : "Post review"}
                          </button>
                        </form>
                      )
                    ) : (
                      <div className="mt-2">
                        <p className="text-[12.5px] leading-relaxed text-navy-500">Sign in to share your review and help other families choose well.</p>
                        <Link to={`/login?redirect=/product/${product.slug}`} className="btn-navy btn-sm mt-3">Sign in to review</Link>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  {reviews.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-navy-900/15 px-6 py-12 text-center">
                      <p className="font-display text-xl text-navy-900">No reviews yet</p>
                      <p className="mt-1 text-[12px] text-navy-500">Be the first to share how this toy was received.</p>
                    </div>
                  ) : (
                    reviews.map((review) => (
                      <article key={review._id} className="rounded-2xl border border-navy-900/[0.07] bg-white p-4 sm:p-5">
                        <div className="flex items-start gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sand text-[11px] font-extrabold text-navy-700">
                            {review.name?.charAt(0)?.toUpperCase()}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="text-[12.5px] font-bold text-navy-900">{review.name}</p>
                                <p className="text-[10.5px] text-navy-400">{formatDate(review.createdAt)}</p>
                              </div>
                              <RatingStars rating={review.rating} />
                            </div>
                            <p className="mt-2 text-[12.5px] leading-relaxed text-navy-600">{review.comment}</p>
                            {(review.user === user?._id || user?.role === "admin") && (
                              <button
                                type="button"
                                onClick={() => deleteReview(review._id)}
                                className="mt-2 text-[10.5px] font-bold text-navy-300 hover:text-rose-500"
                              >
                                Delete review
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section">
          <div className="container-x">
            <SectionHeading
              eyebrow="You may also like"
              title="More from"
              accent="the nest."
              actionLabel="Browse all toys"
              actionTo="/shop"
            />
            <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
