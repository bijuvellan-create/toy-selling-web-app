import { Navigate, useLocation } from "react-router-dom";
import { ShieldX } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { PageLoader } from "../components/Loaders";
import { Link } from "react-router-dom";

export default function ProtectedRoute({ children, admin = false }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Checking your account..." />;

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  if (admin && !isAdmin) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-500">
          <ShieldX className="h-7 w-7" strokeWidth={1.6} />
        </div>
        <p className="eyebrow mt-5 text-gold-600">Private area</p>
        <h1 className="mt-2 text-3xl text-navy-900">Admins only</h1>
        <p className="mt-2 max-w-md text-sm text-navy-500">
          This dashboard is reserved for the PlayNest team. If you believe you should have access, please contact an administrator.
        </p>
        <div className="mt-6 flex gap-3">
          <Link to="/" className="btn-navy btn-sm">Back to the shop</Link>
          <Link to="/account" className="btn-outline btn-sm">My account</Link>
        </div>
      </div>
    );
  }

  return children;
}
