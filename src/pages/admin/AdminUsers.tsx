import { useState } from "react";
import { Search, Filter, Shield, CheckCircle, XCircle, Eye, Ban, MoreVertical } from "lucide-react";
import { MOCK_USERS } from "@/lib/mockData";
import { getTrustLevel, formatDate } from "@/lib/utils";
import AdminSidebar from "@/components/admin/AdminSidebar";
import TrustScoreRing from "@/components/features/TrustScoreRing";
import { toast } from "sonner";

export default function AdminUsers() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "verified" | "unverified">("all");
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  const users = MOCK_USERS.filter((u) => !u.isAdmin);

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchSearch = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.city.toLowerCase().includes(q);
    if (filter === "verified") return matchSearch && u.trustScore >= 70;
    if (filter === "unverified") return matchSearch && u.trustScore < 70;
    return matchSearch;
  });

  return (
    <div className="flex min-h-screen bg-midnight-950">
      <AdminSidebar />
      <main className="flex-1 p-6 lg:p-8 overflow-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Users</h1>
            <p className="text-white/40 text-sm mt-0.5">{users.length} total members</p>
          </div>
          <button className="btn-saffron text-sm px-4 py-2">Export CSV</button>
        </div>

        {/* Filters */}
        <div className="glass-card p-4 mb-6 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              placeholder="Search users..."
              className="input-dark pl-9 text-sm py-2.5"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            {(["all", "verified", "unverified"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all capitalize ${
                  filter === f
                    ? "bg-saffron-400/15 text-saffron-400 border border-saffron-400/30"
                    : "text-white/50 border border-white/10 hover:border-white/20"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/8">
                  {["User", "City", "Trust Score", "Verifications", "Events", "Joined", "Actions"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-white/40 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((user) => {
                  const trustLevel = getTrustLevel(user.trustScore);
                  const verCount = Object.values(user.verifications).filter(Boolean).length;
                  return (
                    <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=ff7c12&color=fff&size=64`}
                            alt={user.name}
                            className="w-9 h-9 rounded-full object-cover"
                          />
                          <div>
                            <div className="text-sm font-semibold text-white">{user.name}</div>
                            <div className="text-xs text-white/40">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-white/60">{user.city}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <TrustScoreRing score={user.trustScore} size={32} strokeWidth={3} showLabel={false} />
                          <span className="text-sm font-bold" style={{ color: trustLevel.color }}>{user.trustScore}</span>
                          <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: trustLevel.bgColor, color: trustLevel.color }}>
                            {trustLevel.label}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Shield className="w-3.5 h-3.5 text-saffron-400" />
                          <span className="text-sm text-white/70">{verCount}/5</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-white/60">{user.eventsAttended}</td>
                      <td className="px-4 py-3 text-xs text-white/40">{formatDate(user.joinedAt)}</td>
                      <td className="px-4 py-3">
                        <div className="relative">
                          <button
                            onClick={() => setMenuOpen(menuOpen === user.id ? null : user.id)}
                            className="p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          {menuOpen === user.id && (
                            <div className="absolute right-0 mt-1 w-40 glass-card py-1 z-10 border border-white/10">
                              <button onClick={() => { toast.info(`Viewing ${user.name}`); setMenuOpen(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/70 hover:text-white hover:bg-white/5 transition-colors">
                                <Eye className="w-3.5 h-3.5" /> View Profile
                              </button>
                              <button onClick={() => { toast.success(`Approved ${user.name}`); setMenuOpen(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-emerald-400 hover:bg-emerald-500/10 transition-colors">
                                <CheckCircle className="w-3.5 h-3.5" /> Approve User
                              </button>
                              <button onClick={() => { toast.warning(`Suspended ${user.name}`); setMenuOpen(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 transition-colors">
                                <Ban className="w-3.5 h-3.5" /> Suspend User
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-12 text-white/40">
              <Search className="w-8 h-8 mx-auto mb-3 opacity-50" />
              <p>No users found matching your search</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
