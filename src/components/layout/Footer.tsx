import { Link } from "react-router-dom";
import { Shield, Twitter, Instagram, Linkedin, Mail } from "lucide-react";
import logoIcon from "@/assets/logo-icon.png";

export default function Footer() {
  return (
    <footer className="border-t border-white/8 bg-midnight-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <img src={logoIcon} alt="Saathi" className="w-8 h-8" />
              <span className="font-display text-xl font-bold text-white">Saathi</span>
            </Link>
            <p className="text-sm text-white/50 leading-relaxed mb-4">
              Find your tribe. India's safest verified social gathering platform for young professionals.
            </p>
            <div className="flex items-center gap-1 text-emerald-400 text-xs font-medium">
              <Shield className="w-3.5 h-3.5" />
              <span>Aadhaar & PAN Verified Platform</span>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Platform</h4>
            <ul className="space-y-2.5">
              {[
                { label: "Discover Events", to: "/events" },
                { label: "Host an Event", to: "/host" },
                { label: "How It Works", to: "/how-it-works" },
                { label: "Trust & Safety", to: "/safety" },
              ].map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-sm text-white/50 hover:text-saffron-400 transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Cities</h4>
            <ul className="space-y-2.5">
              {["Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Pune", "Chennai"].map((city) => (
                <li key={city}>
                  <Link to={`/events?city=${city}`} className="text-sm text-white/50 hover:text-saffron-400 transition-colors">
                    {city}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Company</h4>
            <ul className="space-y-2.5 mb-6">
              {[
                { label: "About Us", to: "/about" },
                { label: "Privacy Policy", to: "/privacy" },
                { label: "Terms of Service", to: "/terms" },
                { label: "Contact", to: "/contact" },
              ].map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-sm text-white/50 hover:text-saffron-400 transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-3">
              {[
                { icon: Twitter, label: "Twitter" },
                { icon: Instagram, label: "Instagram" },
                { icon: Linkedin, label: "LinkedIn" },
                { icon: Mail, label: "Email" },
              ].map(({ icon: Icon, label }) => (
                <button
                  key={label}
                  aria-label={label}
                  className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-saffron-400 hover:border-saffron-400/30 transition-all"
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/8 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/30">
            © 2026 Saathi Technologies Pvt. Ltd. All rights reserved.
          </p>
          <p className="text-xs text-white/30">
            Made with ❤️ for India's young professionals
          </p>
        </div>
      </div>
    </footer>
  );
}
