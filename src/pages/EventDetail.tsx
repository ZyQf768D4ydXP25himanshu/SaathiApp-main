import { useParams, Link } from "react-router-dom";
import {
  MapPin, Clock, Users, ArrowLeft, Shield, Share2,
  CheckCircle, AlertCircle, CalendarDays, Timer
} from "lucide-react";
import { useEventById } from "@/hooks/useEvents";
import { useAuth } from "@/context/AuthContext";
import { formatPrice, formatDate, getTrustLevel } from "@/lib/utils";
import { EVENT_CATEGORIES } from "@/constants";
import TrustScoreRing from "@/components/features/TrustScoreRing";
import BookingModal from "@/components/features/BookingModal";
import { useState } from "react";

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const event = useEventById(id || "");
  const { user } = useAuth();
  const [bookingOpen, setBookingOpen] = useState(false);

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/40 text-lg mb-4">Event not found</p>
          <Link to="/events" className="btn-saffron">Browse Events</Link>
        </div>
      </div>
    );
  }

  const categoryConfig = EVENT_CATEGORIES.find((c) => c.value === event.category);
  const hostTrustLevel = getTrustLevel(event.host.trustScore);
  const spotsLeft = event.capacity - event.attendees;
  const percentFull = (event.attendees / event.capacity) * 100;
  const canBook = user && user.trust_score >= event.minTrustScore;

  return (
    <div className="min-h-screen pt-20">
      {/* Hero Image */}
      <div className="relative h-72 sm:h-96 overflow-hidden">
        <img
          src={event.image || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=400&fit=crop"}
          alt={event.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-midnight-950 via-midnight-950/50 to-transparent" />
        <div className="absolute top-4 left-4 sm:left-8">
          <Link to="/events" className="flex items-center gap-2 text-sm text-white/70 hover:text-white glass-card px-3 py-2 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
        </div>
        <div className="absolute top-4 right-4 sm:right-8">
          <button className="glass-card p-2.5 text-white/60 hover:text-white transition-colors">
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Title Block */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${categoryConfig?.color}`}>
                  {categoryConfig?.icon} {categoryConfig?.label}
                </span>
                {event.isFree && (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full text-emerald-300 bg-emerald-500/20 border border-emerald-500/30">
                    Free Event
                  </span>
                )}
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">{event.title}</h1>
              <p className="text-white/60 text-base leading-relaxed">{event.description}</p>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { icon: CalendarDays, label: "Date", val: formatDate(event.date) },
                { icon: Clock, label: "Time", val: `${event.time} · ${event.duration}` },
                { icon: MapPin, label: "Venue", val: `${event.venue}, ${event.city}` },
                { icon: Users, label: "Attendees", val: `${event.attendees}/${event.capacity}` },
                { icon: Shield, label: "Min. Trust", val: `${event.minTrustScore}/100` },
                { icon: Timer, label: "Spots Left", val: `${spotsLeft} remaining` },
              ].map(({ icon: Icon, label, val }) => (
                <div key={label} className="glass-card p-4">
                  <div className="flex items-center gap-2 mb-1 text-white/40">
                    <Icon className="w-3.5 h-3.5" />
                    <span className="text-xs font-medium">{label}</span>
                  </div>
                  <div className="text-sm font-semibold text-white">{val}</div>
                </div>
              ))}
            </div>

            {/* Tags */}
            {event.tags.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-white/60 mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {event.tags.map((tag) => (
                    <span key={tag} className="px-3 py-1 rounded-full text-xs font-medium bg-white/5 border border-white/10 text-white/60">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Capacity bar */}
            <div className="glass-card p-5">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="font-semibold text-white">Event Capacity</span>
                <span className={spotsLeft <= 5 ? "text-saffron-400 font-bold" : "text-white/60"}>
                  {spotsLeft} spots left
                </span>
              </div>
              <div className="h-2 bg-white/8 rounded-full overflow-hidden mb-2">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${percentFull}%`,
                    background: percentFull > 85 ? "#f97316" : percentFull > 60 ? "#eab308" : "#10b981",
                    transition: "width 0.5s ease",
                  }}
                />
              </div>
              <p className="text-xs text-white/40">{event.attendees} people going · {event.capacity} total spots</p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Booking Card */}
            <div className="glass-card p-6 sticky top-24">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <div className="font-display text-3xl font-bold text-saffron-400">{formatPrice(event.price)}</div>
                  {!event.isFree && <div className="text-xs text-white/40 mt-0.5">per person (incl. taxes)</div>}
                </div>
                {event.isFree && (
                  <span className="text-sm font-bold px-3 py-1 rounded-full text-emerald-300 bg-emerald-500/15 border border-emerald-500/30">
                    Free
                  </span>
                )}
              </div>

              {/* Trust requirement */}
              <div className={`flex items-start gap-2.5 p-3 rounded-xl mb-4 ${
                user && canBook
                  ? "bg-emerald-500/10 border border-emerald-500/20"
                  : "bg-saffron-500/10 border border-saffron-500/20"
              }`}>
                {user && canBook ? (
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-saffron-400 flex-shrink-0 mt-0.5" />
                )}
                <div className="text-xs">
                  <div className={`font-semibold ${user && canBook ? "text-emerald-300" : "text-saffron-300"}`}>
                    {user && canBook ? "You're eligible!" : `Trust Score ${event.minTrustScore}+ Required`}
                  </div>
                  <div className={user && canBook ? "text-emerald-300/60" : "text-saffron-300/60"}>
                    {user ? `Your score: ${user.trust_score}/100` : "Sign in to check eligibility"}
                  </div>
                </div>
              </div>

              {user ? (
                <button
                  onClick={() => setBookingOpen(true)}
                  className="btn-saffron w-full"
                  disabled={spotsLeft === 0}
                >
                  {spotsLeft === 0 ? "Event Full" : event.isFree ? "Book Free Spot" : "Book Now"}
                </button>
              ) : (
                <Link to="/login" className="btn-saffron w-full text-center block">
                  Sign In to Book
                </Link>
              )}

              {spotsLeft <= 5 && spotsLeft > 0 && (
                <p className="text-center text-xs text-saffron-400 mt-2 font-medium animate-pulse">
                  Only {spotsLeft} spots left!
                </p>
              )}
            </div>

            {/* Host Card */}
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-white/60 mb-4">Hosted by</h3>
              <div className="flex items-center gap-3 mb-3">
                <div className="relative">
                  <img
                    src={event.host.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(event.host.name)}&background=ff7c12&color=fff`}
                    alt={event.host.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div
                    className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-midnight-900"
                    style={{ background: hostTrustLevel.color }}
                  />
                </div>
                <div>
                  <div className="font-semibold text-white">{event.host.name}</div>
                  <div className="text-xs text-white/50">{event.host.profession}</div>
                </div>
                <TrustScoreRing score={event.host.trustScore} size={44} strokeWidth={4} showLabel className="ml-auto" />
              </div>
              <div className="flex items-center gap-1.5 text-xs text-emerald-400">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Verified Host · {hostTrustLevel.label}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {user && (
        <BookingModal
          isOpen={bookingOpen}
          onClose={() => setBookingOpen(false)}
          event={event}
        />
      )}
    </div>
  );
}
