import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Plus, ShoppingBag, Check } from "lucide-react";
import RatingStars from "./RatingStars";
import { resolveImage } from "../lib/api";
import { inr } from "../lib/format";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useToast } from "../context/ToastContext";

export default function ProductCard({ product, className = "" }) {
  const { addToCart } = useCart();
  const { has, toggle } = useWishlist();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [imgError, setImgError] = useState(false);

  if (!product) return null;

  const finalPrice = product.finalPrice ?? product.discountPrice ?? product.price;
  const hasDiscount = product.price > finalPrice;
  const discountPercent = hasDiscount ? Math.round(((product.price - finalPrice) / product.price) * 100) : 0;
  const isNew = product.createdAt && Date.now() - new Date(product.createdAt).getTime() < 30 * 24 * 60 * 60 * 1000;
  const outOfStock = product.stock !== undefined && product.stock <= 0;
  const lowStock = !outOfStock && product.stock > 0 && product.stock <= 5;
  const saved = has(product._id);

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock || adding) return;
    setAdding(true);
    try {
      await addToCart(product, 1);
      setAdded(true);
      window.setTimeout(() => setAdded(false), 1800);
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Could not add to cart");
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(product._id);
    toast.info(saved ? "Removed from your wishlist" : "Saved to your wishlist");
  };

  return (
    <article className={`group relative flex flex-col overflow-hidden rounded-[26px] border border-navy-900/[0.07] bg-white transition-all duration-500 hover:-translate-y-1 hover:shadow-lift ${className}`}>
      <div className="relative aspect-square overflow-hidden bg-sand">
        <Link to={`/product/${product.slug}`} className="absolute inset-0 z-[1]" aria-label={product.name}>
          <img
            src={imgError ? "/images/placeholder.svg" : resolveImage(product.images?.[0])}
            alt={product.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06] ${outOfStock ? "opacity-60 grayscale-[35%]" : ""}`}
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 z-[2] flex flex-col items-start gap-1.5">
          {product.isBestSeller && (
            <span className="badge bg-navy-900 text-cream shadow-sm">Bestseller</span>
          )}
          {hasDiscount && (
            <span className="badge bg-gold-400 text-navy-950 shadow-sm">−{discountPercent}%</span>
          )}
          {isNew && !hasDiscount && <span className="badge bg-cream text-navy-800 shadow-sm">New</span>}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          className={`absolute right-3 top-3 z-[3] flex h-9 w-9 items-center justify-center rounded-full border shadow-sm backdrop-blur transition-all ${
            saved
              ? "border-rose-200 bg-rose-50 text-rose-500"
              : "border-white/70 bg-white/85 text-navy-600 hover:bg-white hover:text-rose-500"
          }`}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} strokeWidth={1.8} />
        </button>

        {outOfStock ? (
          <span className="absolute inset-x-4 bottom-4 z-[3] rounded-full bg-navy-950/85 py-2 text-center text-[11px] font-bold uppercase tracking-widest text-cream backdrop-blur">
            Out of stock
          </span>
        ) : (
          <button
            type="button"
            onClick={handleAdd}
            disabled={adding}
            className="absolute inset-x-3 bottom-3 z-[3] flex translate-y-2 items-center justify-center gap-2 rounded-full bg-white/95 py-2.5 text-[12px] font-bold text-navy-900 shadow-soft backdrop-blur transition-all duration-300 hover:bg-navy-900 hover:text-cream disabled:opacity-70 sm:translate-y-3 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
          >
            {added ? <Check className="h-3.5 w-3.5" /> : adding ? <ShoppingBag className="h-3.5 w-3.5 animate-pulse" /> : <Plus className="h-3.5 w-3.5" />}
            {added ? "Added to cart" : adding ? "Adding..." : "Quick add"}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <Link to={`/product/${product.slug}`} className="flex flex-1 flex-col">
          {product.category?.name && (
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-navy-400">
              {product.category.name}
            </p>
          )}
          <h3 className="line-clamp-2 min-h-[2.6em] text-[15px] font-semibold leading-snug text-navy-900 transition group-hover:text-gold-700 sm:text-base">
            {product.name}
          </h3>

          <div className="mt-2 flex items-center justify-between gap-2">
            <RatingStars rating={product.rating || 0} count={product.numReviews} />
            {lowStock && <span className="text-[10px] font-bold text-amber-600">Only {product.stock} left</span>}
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-lg font-extrabold tracking-tight text-navy-900">{inr(finalPrice)}</span>
            {hasDiscount && <span className="text-xs font-medium text-navy-400 line-through">{inr(product.price)}</span>}
          </div>
        </Link>
      </div>
    </article>
  );
}
