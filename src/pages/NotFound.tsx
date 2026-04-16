import { Link } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <div className="font-display text-8xl font-bold gradient-text mb-4">404</div>
        <h1 className="font-display text-3xl font-bold text-white mb-3">Page Not Found</h1>
        <p className="text-white/50 mb-8 max-w-sm">
          Looks like this page has gone off to find its tribe. Let's get you back.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to="/" className="btn-saffron"><Home className="w-4 h-4" /> Go Home</Link>
          <button onClick={() => history.back()} className="btn-ghost"><ArrowLeft className="w-4 h-4" /> Go Back</button>
        </div>
      </div>
    </div>
  );
}
