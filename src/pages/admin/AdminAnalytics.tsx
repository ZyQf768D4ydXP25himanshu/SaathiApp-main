import { TrendingUp, Users, Calendar, IndianRupee, MapPin, Award } from "lucide-react";
import { MOCK_EVENTS, MOCK_ADMIN_STATS } from "@/lib/mockData";
import { CITIES, EVENT_CATEGORIES } from "@/constants";
import { formatPrice } from "@/lib/utils";
import AdminSidebar from "@/components/admin/AdminSidebar";

const MONTHLY_DATA = [
  { month: "Nov", users: 180, events: 8, revenue: 120000 },
  { month: "Dec", users: 240, events: 12, revenue: 185000 },
  { month: "Jan", users: 310, events: 15, revenue: 230000 },
  { month: "Feb", users: 420, events: 20, revenue: 340000 },
  { month: "Mar", users: 580, events: 28, revenue: 480000 },
  { month: "Apr", users: 720, events: 34, revenue: 620000 },
];

const maxUsers = Math.max(...MONTHLY_DATA.map((d) => d.users));

export default function AdminAnalytics() {
  return (
    <div className="flex min-h-screen bg-midnight-950">
      <AdminSidebar />
      <main className="flex-1 p-6 lg:p-8 overflow-auto">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-white">Analytics</h1>
          <p className="text-white/40 text-sm mt-0.5">Platform growth & performance insights</p>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { icon: Users, label: "Total Users", val: MOCK_ADMIN_STATS.totalUsers.toLocaleString("en-IN"), change: "+12%", color: "text-blue-400", bg: "bg-blue-500/15" },
            { icon: Calendar, label: "Events", val: MOCK_ADMIN_STATS.totalEvents, change: "+5%", color: "text-saffron-400", bg: "bg-saffron-500/15" },
            { icon: IndianRupee, label: "Revenue", val: formatPrice(MOCK_ADMIN_STATS.revenue), change: "+23%", color: "text-emerald-400", bg: "bg-emerald-500/15" },
            { icon: Award, label: "Verified Users", val: MOCK_ADMIN_STATS.verifiedUsers.toLocaleString("en-IN"), change: "+18%", color: "text-purple-400", bg: "bg-purple-500/15" },
          ].map(({ icon: Icon, label, val, change, color, bg }) => (
            <div key={label} className="glass-card p-4">
              <div className={`w-9 h-9 rounded-xl ${bg} ${color} flex items-center justify-center mb-3`}>
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div className="font-display text-xl font-bold text-white">{val}</div>
              <div className="text-xs text-white/40 mt-0.5">{label}</div>
              <div className="text-xs text-emerald-400 font-semibold mt-1">{change} this month</div>
            </div>
          ))}
        </div>

        {/* Growth Chart */}
        <div className="glass-card p-6 mb-6">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-saffron-400" />
            <h2 className="font-display text-base font-bold text-white">User Growth (6 months)</h2>
          </div>
          <div className="flex items-end gap-3 h-48">
            {MONTHLY_DATA.map((d) => (
              <div key={d.month} className="flex-1 flex flex-col items-center gap-2">
                <div className="text-xs text-saffron-400 font-semibold">{d.users}</div>
                <div className="w-full rounded-t-lg overflow-hidden" style={{ height: `${(d.users / maxUsers) * 160}px` }}>
                  <div className="w-full h-full" style={{ background: "linear-gradient(180deg, #ff7c12, #ff9c38)" }} />
                </div>
                <div className="text-xs text-white/40">{d.month}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* City Breakdown */}
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-4 h-4 text-saffron-400" />
              <h2 className="font-display text-base font-bold text-white">City Distribution</h2>
            </div>
            <div className="space-y-3">
              {CITIES.slice(0, 6).map((city, i) => {
                const pct = Math.max(20, 95 - i * 12);
                return (
                  <div key={city}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-white/70">{city}</span>
                      <span className="text-saffron-400 font-semibold">{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-saffron-gradient" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-4 h-4 text-saffron-400" />
              <h2 className="font-display text-base font-bold text-white">Event Categories</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {EVENT_CATEGORIES.map((cat) => {
                const count = MOCK_EVENTS.filter((e) => e.category === cat.value).length;
                return (
                  <div key={cat.value} className={`flex items-center gap-2 p-3 rounded-xl border ${cat.color} border-opacity-30`} style={{ background: "rgba(255,255,255,0.03)" }}>
                    <span className="text-lg">{cat.icon}</span>
                    <div>
                      <div className="text-xs font-semibold text-white">{cat.label}</div>
                      <div className="text-xs text-white/40">{count} events</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
