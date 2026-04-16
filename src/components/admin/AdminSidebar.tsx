import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, Calendar, ClipboardList,
  ShieldCheck, Settings, LogOut, TrendingUp, Bell, Shield
} from "lucide-react";
import { adminLogout } from "@/lib/auth";
import { toast } from "sonner";
import logoIcon from "@/assets/logo-icon.png";

const NAV_ITEMS = [
  { to: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/users", icon: Users, label: "Users" },
  { to: "/admin/events", icon: Calendar, label: "Events" },
  { to: "/admin/bookings", icon: ClipboardList, label: "Bookings" },
  { to: "/admin/waitlist", icon: Bell, label: "Waitlist" },
  { to: "/admin/verifications", icon: ShieldCheck, label: "Verifications" },
  { to: "/admin/analytics", icon: TrendingUp, label: "Analytics" },
  { to: "/admin/settings", icon: Settings, label: "Settings" },
];

export default function AdminSidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    adminLogout();
    toast.success("Signed out of admin panel");
    navigate("/admin/login");
  };

  return (
    <aside className="w-64 flex-shrink-0 flex flex-col bg-midnight-950/95 border-r border-white/8 min-h-screen sticky top-0">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-white/8">
        <img src={logoIcon} alt="Saathi" className="w-8 h-8" />
        <div>
          <div className="font-display text-base font-bold text-white">Saathi Admin</div>
          <div className="flex items-center gap-1 text-[10px] text-saffron-400 font-medium">
            <Shield className="w-3 h-3" /> Control Panel
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
          const isActive = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`admin-sidebar-item ${isActive ? "active" : "text-white/50"}`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-saffron-400" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-white/8">
        <div className="px-4 py-3 rounded-xl bg-white/3 border border-white/8 mb-3">
          <div className="text-xs text-white/40">Logged in as</div>
          <div className="text-sm font-semibold text-white">admin@saathi.in</div>
        </div>
        <button
          onClick={handleLogout}
          className="admin-sidebar-item text-red-400 hover:text-red-300 hover:bg-red-500/10 w-full"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
