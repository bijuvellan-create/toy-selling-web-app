import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-[110px] font-light leading-none text-gold-400 sm:text-[150px]">404</p>
      <div className="-mt-4 flex h-14 w-14 items-center justify-center rounded-full bg-navy-900 text-cream">
        <Compass className="h-6 w-6" />
      </div>
      <h1 className="mt-6 text-balance text-3xl text-navy-900 sm:text-4xl">This toy rolled under the sofa.</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-navy-500">
        We couldn't find the page you were looking for. It may have moved, or the link may be a little wonky.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-navy">
          <ArrowLeft className="h-4 w-4" /> Back home
        </Link>
        <Link to="/shop" className="btn-outline">Browse the shop</Link>
      </div>
    </div>
  );
}
