import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, Shield, ChevronDown, LogOut, User, Calendar, AlertTriangle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getTrustLevel } from "@/lib/utils";
import logoIcon from "@/assets/logo-icon.png";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  const trustLevel = user ? getTrustLevel(user.trust_score) : null;

  const navLinks = [
    { href: "/events", label: "Discover" },
    { href: "/verify", label: "Verify" },
  ];

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-midnight-950/90 backdrop-blur-xl border-b border-white/8 shadow-lg"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <img src={logoIcon} alt="Saathi" className="w-8 h-8 object-contain" />
            <span className="font-display text-xl font-bold text-white">Saathi</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  location.pathname === link.href
                    ? "text-saffron-400 bg-saffron-400/10"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                {/* SOS quick button */}
                <div
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/30 text-red-400 text-xs font-semibold cursor-pointer hover:bg-red-500/10 transition-colors"
                  title="Hold SOS button (bottom-right) for emergency"
                >
                  <AlertTriangle className="w-3.5 h-3.5" /> SOS
                </div>

                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-white/10 hover:border-saffron-400/30 transition-all duration-200 bg-white/5"
                  >
                    <div className="relative">
                      <div className="w-8 h-8 rounded-full bg-saffron-500/20 border border-saffron-500/30 flex items-center justify-center">
                        <span className="text-saffron-400 text-xs font-bold">{user.username.slice(0, 1).toUpperCase()}</span>
                      </div>
                      <span
                        className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-midnight-950"
                        style={{ background: trustLevel?.color || "#10b981" }}
                      />
                    </div>
                    <div className="text-left">
                      <div className="text-xs font-semibold text-white leading-none">{user.username.split("_")[0]}</div>
                      <div className="text-[10px] text-white/50 leading-none mt-0.5">{user.trust_score}/100</div>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-white/40 transition-transform ${profileOpen ? "rotate-180" : ""}`} />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-52 glass-card py-2 border border-white/10">
                      <Link to="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/80 hover:text-white hover:bg-white/5 transition-colors">
                        <User className="w-4 h-4" /> My Profile
                      </Link>
                      <Link to="/my-events" className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/80 hover:text-white hover:bg-white/5 transition-colors">
                        <Calendar className="w-4 h-4" /> My Events
                      </Link>
                      <Link to="/verify" className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/80 hover:text-white hover:bg-white/5 transition-colors">
                        <Shield className="w-4 h-4" /> Verification
                      </Link>
                      <div className="border-t border-white/8 mt-1 pt-1">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                        >
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-ghost text-sm px-4 py-2">Sign In</Link>
                <Link to="/register" className="btn-saffron text-sm px-4 py-2">Join Free</Link>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-colors"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden border-t border-white/8 py-4 flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="px-4 py-3 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-white/8 mt-2 pt-3 flex flex-col gap-2 px-2">
              {user ? (
                <>
                  <div className="px-3 py-2 text-sm text-white/60">
                    Signed in as <strong className="text-white">{user.username}</strong> · Trust: {user.trust_score}/100
                  </div>
                  <Link to="/profile" className="btn-ghost text-sm">My Profile</Link>
                  <button onClick={handleLogout} className="btn-ghost text-sm text-red-400">Sign Out</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn-ghost text-sm">Sign In</Link>
                  <Link to="/register" className="btn-saffron text-sm">Join Free</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
