import { useState } from "react";
import { Bell, Mail, MapPin, Trash2, CheckCircle, Search } from "lucide-react";
import { MOCK_WAITLIST } from "@/lib/mockData";
import { formatDate } from "@/lib/utils";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { toast } from "sonner";

export default function AdminWaitlist() {
  const [entries, setEntries] = useState(MOCK_WAITLIST);
  const [search, setSearch] = useState("");

  const filtered = entries.filter((e) => {
    const q = search.toLowerCase();
    return !q || e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || e.city.toLowerCase().includes(q);
  });

  const handleInvite = (id: string, name: string) => {
    toast.success(`Invite sent to ${name}`);
  };

  const handleRemove = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    toast.success("Entry removed from waitlist");
  };

  return (
    <div className="flex min-h-screen bg-midnight-950">
      <AdminSidebar />
      <main className="flex-1 p-6 lg:p-8 overflow-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Waitlist</h1>
            <p className="text-white/40 text-sm mt-0.5">{entries.length} people waiting · 12,456 total signups</p>
          </div>
          <button onClick={() => toast.info("Bulk invite sent!")} className="btn-saffron text-sm px-4 py-2">
            <Bell className="w-4 h-4" /> Send Bulk Invite
          </button>
        </div>

        <div className="glass-card p-4 mb-6">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              placeholder="Search waitlist..."
              className="input-dark pl-9 text-sm py-2.5"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="glass-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/8">
                {["Name", "Email", "City", "Signed Up", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-white/40 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((entry) => (
                <tr key={entry.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-white">{entry.name}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 text-sm text-white/60">
                      <Mail className="w-3.5 h-3.5 text-white/30" /> {entry.email}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 text-sm text-white/60">
                      <MapPin className="w-3.5 h-3.5 text-white/30" /> {entry.city}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-white/40">{formatDate(entry.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleInvite(entry.id, entry.name)}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Invite
                      </button>
                      <button
                        onClick={() => handleRemove(entry.id)}
                        className="p-1.5 rounded-lg text-red-400/60 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
