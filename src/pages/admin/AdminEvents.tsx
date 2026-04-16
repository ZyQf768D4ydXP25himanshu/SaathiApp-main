import { useState } from "react";
import { Search, Plus, Eye, Edit, Trash2, CheckCircle, XCircle, MoreVertical } from "lucide-react";
import { MOCK_EVENTS } from "@/lib/mockData";
import { formatPrice, formatDate, getTrustLevel } from "@/lib/utils";
import { EVENT_CATEGORIES } from "@/constants";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { toast } from "sonner";

export default function AdminEvents() {
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [events, setEvents] = useState(MOCK_EVENTS);

  const filtered = events.filter((e) => {
    const q = search.toLowerCase();
    return !q || e.title.toLowerCase().includes(q) || e.city.toLowerCase().includes(q);
  });

  const handleDelete = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
    toast.success("Event removed");
    setMenuOpen(null);
  };

  return (
    <div className="flex min-h-screen bg-midnight-950">
      <AdminSidebar />
      <main className="flex-1 p-6 lg:p-8 overflow-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Events</h1>
            <p className="text-white/40 text-sm mt-0.5">{events.length} total events</p>
          </div>
          <button onClick={() => toast.info("Create event — coming soon!")} className="btn-saffron text-sm px-4 py-2">
            <Plus className="w-4 h-4" /> Create Event
          </button>
        </div>

        {/* Search */}
        <div className="glass-card p-4 mb-6">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              placeholder="Search events..."
              className="input-dark pl-9 text-sm py-2.5"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((event) => {
            const catConfig = EVENT_CATEGORIES.find((c) => c.value === event.category);
            const spotsLeft = event.capacity - event.attendees;
            return (
              <div key={event.id} className="glass-card p-4 flex gap-4">
                <img src={event.image} alt={event.title} className="w-20 h-20 rounded-xl object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white leading-tight line-clamp-2">{event.title}</h3>
                    <div className="relative flex-shrink-0">
                      <button
                        onClick={() => setMenuOpen(menuOpen === event.id ? null : event.id)}
                        className="p-1 rounded text-white/30 hover:text-white hover:bg-white/5"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {menuOpen === event.id && (
                        <div className="absolute right-0 mt-1 w-36 glass-card py-1 z-10 border border-white/10">
                          <button onClick={() => { toast.info("View event"); setMenuOpen(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/70 hover:text-white hover:bg-white/5">
                            <Eye className="w-3.5 h-3.5" /> View
                          </button>
                          <button onClick={() => { toast.info("Edit event"); setMenuOpen(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/70 hover:text-white hover:bg-white/5">
                            <Edit className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button onClick={() => handleDelete(event.id)} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10">
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full border ${catConfig?.color}`}>
                      {catConfig?.icon} {catConfig?.label}
                    </span>
                    <span className="text-[10px] text-white/40">{event.city}</span>
                    <span className="text-[10px] text-white/40">{formatDate(event.date)}</span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-saffron-400">{formatPrice(event.price)}</span>
                      <span className="text-xs text-white/40">{event.attendees}/{event.capacity}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {spotsLeft > 0 ? (
                        <span className="flex items-center gap-1 text-[10px] text-emerald-400"><CheckCircle className="w-3 h-3" /> Active</span>
                      ) : (
                        <span className="flex items-center gap-1 text-[10px] text-red-400"><XCircle className="w-3 h-3" /> Full</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-white/40">
            <p>No events found</p>
          </div>
        )}
      </main>
    </div>
  );
}
