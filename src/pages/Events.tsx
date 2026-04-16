import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Filter, X, SlidersHorizontal, MapPin } from "lucide-react";
import { useEvents } from "@/hooks/useEvents";
import { CITIES, EVENT_CATEGORIES } from "@/constants";
import type { EventCategory } from "@/types";
import EventCard from "@/components/features/EventCard";

export default function Events() {
  const [searchParams] = useSearchParams();
  const { events, filters, updateFilter, resetFilters } = useEvents();
  const [filterOpen, setFilterOpen] = useState(false);

  // Apply URL params
  useEffect(() => {
    const city = searchParams.get("city");
    const category = searchParams.get("category");
    if (city) updateFilter("city", city);
    if (category) updateFilter("category", category as EventCategory);
  }, [searchParams]);

  const hasFilters = filters.city || filters.category || filters.search || filters.priceRange !== "all";

  return (
    <div className="min-h-screen pt-20">
      {/* Header */}
      <div className="border-b border-white/8 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-6">
            Discover Events
          </h1>

          {/* Search */}
          <div className="relative max-w-2xl mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
            <input
              type="text"
              placeholder="Search events, cities, tags..."
              className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-saffron-400/50 transition-colors"
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
            />
            {filters.search && (
              <button
                onClick={() => updateFilter("search", "")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick filters row */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Cities */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <MapPin className="w-4 h-4 text-white/30" />
              <button
                onClick={() => updateFilter("city", "")}
                className={`city-chip ${!filters.city ? "selected" : ""}`}
              >
                All Cities
              </button>
              {CITIES.slice(0, 6).map((city) => (
                <button
                  key={city}
                  onClick={() => updateFilter("city", city === filters.city ? "" : city)}
                  className={`city-chip ${filters.city === city ? "selected" : ""}`}
                >
                  {city}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              {hasFilters && (
                <button onClick={resetFilters} className="flex items-center gap-1.5 text-xs text-white/40 hover:text-saffron-400 transition-colors border border-white/10 px-3 py-1.5 rounded-lg">
                  <X className="w-3 h-3" /> Clear Filters
                </button>
              )}
              <button
                onClick={() => setFilterOpen(!filterOpen)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium transition-all ${
                  filterOpen ? "border-saffron-400/50 text-saffron-400 bg-saffron-400/10" : "border-white/10 text-white/60 hover:border-white/20"
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" /> Filters
              </button>
            </div>
          </div>

          {/* Expanded filters */}
          {filterOpen && (
            <div className="mt-4 p-4 rounded-xl border border-white/10 bg-white/3 flex flex-wrap gap-4">
              {/* Category */}
              <div className="flex-1 min-w-48">
                <label className="block text-xs text-white/40 mb-2 font-medium">Category</label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => updateFilter("category", "")}
                    className={`city-chip text-xs py-1 ${!filters.category ? "selected" : ""}`}
                  >
                    All
                  </button>
                  {EVENT_CATEGORIES.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => updateFilter("category", cat.value === filters.category ? "" : cat.value as EventCategory)}
                      className={`city-chip text-xs py-1 ${filters.category === cat.value ? "selected" : ""}`}
                    >
                      {cat.icon} {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div>
                <label className="block text-xs text-white/40 mb-2 font-medium">Price</label>
                <div className="flex gap-2">
                  {[
                    { val: "all", label: "All" },
                    { val: "free", label: "Free only" },
                    { val: "paid", label: "Paid only" },
                  ].map(({ val, label }) => (
                    <button
                      key={val}
                      onClick={() => updateFilter("priceRange", val as "all" | "free" | "paid")}
                      className={`city-chip text-xs py-1 ${filters.priceRange === val ? "selected" : ""}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Events Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <p className="text-white/50 text-sm">
            <span className="text-white font-semibold">{events.length}</span> events found
            {filters.city && <span> in <span className="text-saffron-400">{filters.city}</span></span>}
          </p>
        </div>

        {events.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="font-display text-xl font-bold text-white mb-2">No events found</h3>
            <p className="text-white/40 mb-6">Try adjusting your filters or search query</p>
            <button onClick={resetFilters} className="btn-saffron">Clear Filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
