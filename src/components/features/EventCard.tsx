import { Link } from "react-router-dom";
import { MapPin, Clock, Users, Star, ArrowRight, Shield, Zap } from "lucide-react";
import { formatPrice, formatDateShort, getDaysUntil, getTrustLevel, truncate } from "@/lib/utils";
import { EVENT_CATEGORIES } from "@/constants";
import type { Event } from "@/types";
import TrustScoreRing from "@/components/features/TrustScoreRing";

interface EventCardProps {
  event: Event;
  featured?: boolean;
}

export default function EventCard({ event, featured = false }: EventCardProps) {
  const categoryConfig = EVENT_CATEGORIES.find((c) => c.value === event.category);
  const hostTrustLevel = getTrustLevel(event.host.trustScore);
  const daysUntil = getDaysUntil(event.date);
  const spotsLeft = event.capacity - event.attendees;
  const percentFull = (event.attendees / event.capacity) * 100;

  return (
    <Link to={`/events/${event.id}`} className="block group">
      <div className="glass-card-hover overflow-hidden h-full flex flex-col">
        {/* Image */}
        <div className="relative overflow-hidden aspect-[16/9]">
          <img
            src={event.image || `https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=338&fit=crop&q=auto&${event.id}`}
            alt={event.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-midnight-950/80 via-transparent to-transparent" />

          {/* Overlays */}
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${categoryConfig?.color}`}>
              {categoryConfig?.icon} {categoryConfig?.label}
            </span>
            {event.isFree && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 flex items-center gap-1">
                <Zap className="w-3 h-3" /> Free
              </span>
            )}
          </div>

          <div className="absolute top-3 right-3">
            <span className="text-xs font-semibold px-2 py-1 rounded-lg bg-midnight-950/70 text-white/80 backdrop-blur-sm border border-white/10">
              {daysUntil}
            </span>
          </div>

          <div className="absolute bottom-3 left-3">
            <div className="flex items-center gap-1 text-white/70 text-xs">
              <MapPin className="w-3 h-3" />
              <span>{event.city}</span>
            </div>
          </div>

          {/* Minimum Trust Score */}
          {event.minTrustScore > 0 && (
            <div className="absolute bottom-3 right-3 flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-midnight-950/70 backdrop-blur-sm border border-white/10">
              <Shield className="w-3 h-3 text-saffron-400" />
              <span className="text-white/70">{event.minTrustScore}+ trust</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col gap-3 flex-1">
          <div>
            <h3 className="font-display font-semibold text-white text-base leading-snug group-hover:text-saffron-300 transition-colors line-clamp-2">
              {event.title}
            </h3>
            <p className="text-sm text-white/50 mt-1.5 line-clamp-2 leading-relaxed">
              {truncate(event.description, 100)}
            </p>
          </div>

          {/* Date & Time */}
          <div className="flex items-center gap-3 text-xs text-white/50">
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatDateShort(event.date)} · {event.time}</span>
            </div>
            <span>·</span>
            <span>{event.duration}</span>
          </div>

          {/* Capacity bar */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <div className="flex items-center gap-1 text-white/50">
                <Users className="w-3.5 h-3.5" />
                <span>{event.attendees}/{event.capacity} going</span>
              </div>
              <span className={spotsLeft <= 5 ? "text-saffron-400 font-semibold" : "text-white/40"}>
                {spotsLeft} spots left
              </span>
            </div>
            <div className="h-1 bg-white/8 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${percentFull}%`,
                  background: percentFull > 85 ? "#f97316" : percentFull > 60 ? "#eab308" : "#10b981",
                }}
              />
            </div>
          </div>

          {/* Host & Price */}
          <div className="flex items-center justify-between pt-1 border-t border-white/8 mt-auto">
            <div className="flex items-center gap-2">
              <div className="relative">
                <img
                  src={event.host.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(event.host.name)}&background=ff7c12&color=fff&size=64`}
                  alt={event.host.name}
                  className="w-7 h-7 rounded-full object-cover"
                />
                <div
                  className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-midnight-900"
                  style={{ background: hostTrustLevel.color }}
                />
              </div>
              <div>
                <div className="text-xs font-medium text-white/70">{event.host.name.split(" ")[0]}</div>
                <div className="text-[10px] text-white/40">{event.host.trustScore}/100 trust</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-saffron-400 text-base">
                {formatPrice(event.price)}
              </span>
              <ArrowRight className="w-4 h-4 text-white/30 group-hover:text-saffron-400 group-hover:translate-x-0.5 transition-all" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
