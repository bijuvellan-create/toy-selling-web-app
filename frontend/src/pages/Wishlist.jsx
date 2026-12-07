import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import api from "../lib/api";
import { useWishlist } from "../context/WishlistContext";
import ProductCard from "../components/ProductCard";
import { EmptyState } from "../components/Loaders";
import PageHero from "../components/PageHero";

export default function Wishlist() {
  const { ids } = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const idString = [...ids].join(",");

  useEffect(() => {
    if (!idString) {
      setProducts([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    Promise.all(
      [...ids].map((id) =>
        api
          .get(`/products/${id}`)
          .then(({ data }) => data.product)
          .catch(() => null)
      )
    )
      .then((list) => {
        if (!cancelled) setProducts(list.filter(Boolean));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idString]);

  return (
    <div>
      <PageHero
        eyebrow="Your wishlist"
        title="Saved for"
        accent="someday."
        description="The toys that caught their eye. Keep them here, share the list, or make someone's day."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Wishlist" }]}
      />

      <section className="section">
        <div className="container-x">
          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-3xl bg-white">
                  <div className="skeleton aspect-square" />
                  <div className="space-y-3 p-4">
                    <div className="skeleton h-3 w-1/2 rounded-full" />
                    <div className="skeleton h-4 w-4/5 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="Nothing saved yet"
              description="Tap the heart on any toy to keep it here for later. Great for birthday lists and gentle hints."
              actionLabel="Find something lovely"
              actionTo="/shop"
            />
          ) : (
            <>
              <div className="mb-5 flex items-center justify-between">
                <p className="text-sm font-bold text-navy-900">
                  {products.length} saved {products.length === 1 ? "toy" : "toys"}
                </p>
                <Link to="/shop" className="link-arrow text-xs">Keep browsing →</Link>
              </div>
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
