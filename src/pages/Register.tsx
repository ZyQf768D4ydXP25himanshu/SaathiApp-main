import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, CheckCircle, ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { CITIES } from "@/constants";
import { toast } from "sonner";
import logoIcon from "@/assets/logo-icon.png";

const PERKS = [
  "Access to verified, curated events",
  "Trust Score profile badge",
  "Safe community of real people",
  "Events across 10+ Indian cities",
];

export default function Register() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    city: "",
    profession: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (key: string, val: string) =>
    setForm((p) => ({ ...p, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      await register(form);
      toast.success("Account created! Please check your email to confirm, then verify your identity.");
      navigate("/verify");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 pt-24">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left panel */}
        <div className="lg:col-span-2 flex flex-col justify-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-8">
            <img src={logoIcon} alt="Saathi" className="w-9 h-9" />
            <span className="font-display text-xl font-bold text-white">Saathi</span>
          </Link>
          <h1 className="font-display text-3xl font-bold text-white mb-3">Find Your Tribe.</h1>
          <p className="text-white/50 text-sm leading-relaxed mb-8">
            Join India's most trusted social gathering platform for verified young professionals.
          </p>
          <div className="space-y-3">
            {PERKS.map((perk) => (
              <div key={perk} className="flex items-start gap-2.5 text-sm text-white/70">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>{perk}</span>
              </div>
            ))}
          </div>
          <div className="mt-8 p-4 rounded-xl bg-saffron-500/10 border border-saffron-500/20">
            <div className="text-sm text-saffron-300 font-semibold mb-1">Starting Trust Score: 20/100</div>
            <div className="text-xs text-saffron-300/60">Verify phone, Aadhaar, PAN & face to unlock all events.</div>
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-3 glass-card p-8">
          <h2 className="font-display text-xl font-bold text-white mb-6">Create Your Account</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-white/60 mb-1.5">Username</label>
              <input
                type="text"
                className="input-dark"
                placeholder="priya_sharma"
                value={form.username}
                onChange={(e) => handleChange("username", e.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-white/60 mb-1.5">Email Address</label>
              <input
                type="email"
                className="input-dark"
                placeholder="priya@example.com"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5">City</label>
              <select
                className="input-dark"
                value={form.city}
                onChange={(e) => handleChange("city", e.target.value)}
                required
              >
                <option value="">Select city...</option>
                {CITIES.map((c) => (
                  <option key={c} value={c} className="bg-midnight-900">{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5">Profession</label>
              <input
                type="text"
                className="input-dark"
                placeholder="Product Manager"
                value={form.profession}
                onChange={(e) => handleChange("profession", e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5">Password</label>
              <input
                type="password"
                className="input-dark"
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={(e) => handleChange("password", e.target.value)}
                minLength={6}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5">Confirm Password</label>
              <input
                type="password"
                className="input-dark"
                placeholder="Repeat password"
                value={form.confirmPassword}
                onChange={(e) => handleChange("confirmPassword", e.target.value)}
                required
              />
            </div>

            <div className="sm:col-span-2 text-xs text-white/30">
              By registering, you agree to our{" "}
              <Link to="/terms" className="text-saffron-400 hover:underline">Terms of Service</Link>
              {" "}and{" "}
              <Link to="/privacy" className="text-saffron-400 hover:underline">Privacy Policy</Link>.
            </div>

            <div className="sm:col-span-2">
              <button type="submit" disabled={loading} className="btn-saffron w-full disabled:opacity-50">
                {loading ? (
                  <span className="flex items-center gap-2 justify-center">
                    <Loader2 className="w-4 h-4 animate-spin" /> Creating account...
                  </span>
                ) : (
                  <span className="flex items-center gap-2 justify-center">
                    Create Account <ArrowRight className="w-4 h-4" />
                  </span>
                )}
              </button>
            </div>
          </form>

          <p className="text-center text-sm text-white/40 mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-saffron-400 hover:text-saffron-300 font-semibold">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
