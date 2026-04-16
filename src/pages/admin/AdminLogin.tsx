import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Eye, EyeOff, AlertTriangle, Lock, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { ADMIN_CREDENTIALS } from "@/constants";
import { storeAdmin } from "@/lib/auth";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Admin auth: verify against hardcoded credentials (or can use Supabase admin role)
    if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
      storeAdmin();
      toast.success("Admin access granted");
      navigate("/admin/dashboard");
    } else {
      // Also try Supabase auth for admin users
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (!error && data.user) {
        const { data: profile } = await supabase
          .from("user_profiles")
          .select("is_admin")
          .eq("id", data.user.id)
          .single();

        if ((profile as { is_admin?: boolean })?.is_admin) {
          storeAdmin();
          toast.success("Admin access granted");
          navigate("/admin/dashboard");
          setLoading(false);
          return;
        }
        await supabase.auth.signOut();
      }
      toast.error("Invalid admin credentials");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-midnight-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-saffron-500/20 border border-saffron-500/30 mb-4">
            <Shield className="w-8 h-8 text-saffron-400" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Admin Access</h1>
          <p className="text-white/40 text-sm mt-1">Saathi Platform Control Panel</p>
        </div>

        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-saffron-500/10 border border-saffron-500/20 mb-6">
          <AlertTriangle className="w-4 h-4 text-saffron-400 flex-shrink-0 mt-0.5" />
          <div className="text-saffron-300/80 text-xs">
            Restricted to authorized administrators only. All access attempts are logged.
          </div>
        </div>

        <div className="glass-card p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5">Admin Email</label>
              <input
                type="email"
                className="input-dark"
                placeholder="admin@saathi.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5">Admin Password</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  className="input-dark pr-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"
                  onClick={() => setShowPass(!showPass)}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-saffron w-full mt-2 disabled:opacity-50">
              {loading ? (
                <span className="flex items-center gap-2 justify-center">
                  <Loader2 className="w-4 h-4 animate-spin" /> Authenticating...
                </span>
              ) : (
                <span className="flex items-center gap-2 justify-center">
                  <Lock className="w-4 h-4" /> Access Admin Panel
                </span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
