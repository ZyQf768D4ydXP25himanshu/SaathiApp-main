import { useState, useMemo } from "react";
import { MOCK_EVENTS } from "@/lib/mockData";
import type { Event, EventCategory } from "@/types";

interface EventFilters {
  city: string;
  category: EventCategory | "";
  search: string;
  priceRange: "all" | "free" | "paid";
  minTrustScore: number;
}

export function useEvents() {
  const [filters, setFilters] = useState<EventFilters>({
    city: "",
    category: "",
    search: "",
    priceRange: "all",
    minTrustScore: 0,
  });

  const filtered = useMemo(() => {
    return MOCK_EVENTS.filter((event) => {
      if (filters.city && event.city !== filters.city) return false;
      if (filters.category && event.category !== filters.category) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (
          !event.title.toLowerCase().includes(q) &&
          !event.description.toLowerCase().includes(q) &&
          !event.city.toLowerCase().includes(q) &&
          !event.tags.some((t) => t.toLowerCase().includes(q))
        ) return false;
      }
      if (filters.priceRange === "free" && !event.isFree) return false;
      if (filters.priceRange === "paid" && event.isFree) return false;
      return true;
    });
  }, [filters]);

  const updateFilter = <K extends keyof EventFilters>(key: K, value: EventFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters({ city: "", category: "", search: "", priceRange: "all", minTrustScore: 0 });
  };

  return { events: filtered, filters, updateFilter, resetFilters, totalEvents: MOCK_EVENTS.length };
}

export function useEventById(id: string): Event | undefined {
  return MOCK_EVENTS.find((e) => e.id === id);
}
