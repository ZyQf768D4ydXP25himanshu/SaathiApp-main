import { TrendingUp, Users, Calendar, IndianRupee, Bell, ShieldCheck, Activity, ArrowUpRight } from "lucide-react";
import { MOCK_ADMIN_STATS, MOCK_EVENTS, MOCK_USERS, MOCK_WAITLIST } from "@/lib/mockData";
import { formatPrice, formatDateShort, getTrustLevel } from "@/lib/utils";
import AdminSidebar from "@/components/admin/AdminSidebar";
import TrustScoreRing from "@/components/features/TrustScoreRing";

const STAT_CARDS = [
  {
    icon: Users,
    label: "Total Users",
    value: MOCK_ADMIN_STATS.totalUsers.toLocaleString("en-IN"),
    sub: `${MOCK_ADMIN_STATS.verifiedUsers.toLocaleString("en-IN")} verified`,
    color: "text-blue-400",
    bg: "bg-blue-500/15",
    trend: "+12%",
  },
  {
    icon: Calendar,
    label: "Active Events",
    value: MOCK_ADMIN_STATS.activeEvents,
    sub: `${MOCK_ADMIN_STATS.totalEvents} total`,
    color: "text-saffron-400",
    bg: "bg-saffron-500/15",
    trend: "+5%",
  },
  {
    icon: IndianRupee,
    label: "Revenue",
    value: formatPrice(MOCK_ADMIN_STATS.revenue),
    sub: "This month",
    color: "text-emerald-400",
    bg: "bg-emerald-500/15",
    trend: "+23%",
  },
  {
    icon: Bell,
    label: "Waitlist",
    value: MOCK_ADMIN_STATS.waitlistCount.toLocaleString("en-IN"),
    sub: "Across all cities",
    color: "text-purple-400",
    bg: "bg-purple-500/15",
    trend: "+31%",
  },
];

export default function AdminDashboard() {
  const recentEvents = MOCK_EVENTS.slice(0, 5);
  const recentUsers = MOCK_USERS.filter((u) => !u.isAdmin).slice(0, 5);

  return (
    <div className="flex min-h-screen bg-midnight-950">
      <AdminSidebar />
      <main className="flex-1 p-6 lg:p-8 overflow-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Dashboard</h1>
            <p className="text-white/40 text-sm mt-0.5">Platform overview — Updated just now</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            Live
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          {STAT_CARDS.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="glass-card p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center ${stat.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1 text-xs text-emerald-400 font-semibold">
                    <ArrowUpRight className="w-3 h-3" />
                    {stat.trend}
                  </div>
                </div>
                <div className="font-display text-2xl font-bold text-white mb-0.5">{stat.value}</div>
                <div className="text-xs text-white/40">{stat.label}</div>
                <div className="text-xs text-white/30 mt-0.5">{stat.sub}</div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
          {/* Recent Events */}
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-base font-bold text-white">Recent Events</h2>
              <a href="/admin/events" className="text-xs text-saffron-400 hover:text-saffron-300 transition-colors">View all →</a>
            </div>
            <div className="space-y-3">
              {recentEvents.map((ev) => (
                <div key={ev.id} className="flex items-center gap-3 py-2.5 border-b border-white/5 last:border-0">
                  <img src={ev.image} alt={ev.title} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{ev.title}</p>
                    <p className="text-xs text-white/40 mt-0.5">{ev.city} · {formatDateShort(ev.date)}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-semibold text-saffron-400">{formatPrice(ev.price)}</div>
                    <div className="text-xs text-white/30">{ev.attendees}/{ev.capacity}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Users */}
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-base font-bold text-white">Recent Members</h2>
              <a href="/admin/users" className="text-xs text-saffron-400 hover:text-saffron-300 transition-colors">View all →</a>
            </div>
            <div className="space-y-3">
              {recentUsers.map((user) => {
                const trustLevel = getTrustLevel(user.trustScore);
                return (
                  <div key={user.id} className="flex items-center gap-3 py-2.5 border-b border-white/5 last:border-0">
                    <img
                      src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=ff7c12&color=fff&size=64`}
                      alt={user.name}
                      className="w-9 h-9 rounded-full object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white">{user.name}</p>
                      <p className="text-xs text-white/40">{user.profession} · {user.city}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <TrustScoreRing score={user.trustScore} size={32} strokeWidth={3} showLabel={false} />
                      <span className="text-xs font-semibold" style={{ color: trustLevel.color }}>
                        {user.trustScore}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Verification Stats */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-5">
            <ShieldCheck className="w-5 h-5 text-saffron-400" />
            <h2 className="font-display text-base font-bold text-white">Verification Breakdown</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {[
              { label: "Email", count: 2420, pct: 85 },
              { label: "Phone", count: 2130, pct: 75 },
              { label: "Aadhaar", count: 1560, pct: 55 },
              { label: "PAN", count: 1200, pct: 42 },
              { label: "Face", count: 890, pct: 31 },
            ].map((item) => (
              <div key={item.label} className="text-center">
                <div className="font-display text-xl font-bold text-white mb-1">{item.count.toLocaleString("en-IN")}</div>
                <div className="h-1.5 bg-white/8 rounded-full overflow-hidden mb-1.5">
                  <div className="h-full rounded-full bg-saffron-gradient" style={{ width: `${item.pct}%` }} />
                </div>
                <div className="text-xs text-white/40">{item.label} ({item.pct}%)</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
