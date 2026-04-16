import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Shield, ArrowRight, MapPin, Users, Star, Zap, CheckCircle,
  ChevronRight, Building, Phone, CreditCard, Scan, TrendingUp, Award
} from "lucide-react";
import { MOCK_EVENTS, MOCK_ADMIN_STATS } from "@/lib/mockData";
import { CITIES, EVENT_CATEGORIES } from "@/constants";
import EventCard from "@/components/features/EventCard";
import WaitlistModal from "@/components/features/WaitlistModal";
import heroImg from "@/assets/hero-bg.jpg";
import communityImg from "@/assets/community-photo.jpg";

const TRUST_STEPS = [
  { icon: Phone, label: "Phone OTP", desc: "Verify your mobile number", points: 15, color: "text-blue-400" },
  { icon: Shield, label: "Aadhaar", desc: "Government-backed identity", points: 25, color: "text-saffron-400" },
  { icon: CreditCard, label: "PAN Card", desc: "Financial identity layer", points: 10, color: "text-purple-400" },
  { icon: Scan, label: "Face ID", desc: "Biometric confirmation", points: 10, color: "text-emerald-400" },
];

const TESTIMONIALS = [
  {
    name: "Aisha Khan",
    city: "Mumbai",
    profession: "Marketing Lead",
    quote: "Finally, a social platform where I know the people are real. Met my current co-founder at a Saathi event!",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=face",
    score: 90,
  },
  {
    name: "Karthik Iyer",
    city: "Bengaluru",
    profession: "Software Architect",
    quote: "The Aadhaar verification gives everyone a sense of accountability. Events are so much more genuine here.",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=80&h=80&fit=crop&crop=face",
    score: 85,
  },
  {
    name: "Riya Malhotra",
    city: "Delhi",
    profession: "VC Analyst",
    quote: "Saathi curates exactly the kind of meaningful, small-group events I was always looking for in Delhi.",
    avatar: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=80&h=80&fit=crop&crop=face",
    score: 95,
  },
];

export default function Home() {
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState<string>("");
  const featuredEvents = MOCK_EVENTS.slice(0, 3);

  const stats = [
    { value: `${(MOCK_ADMIN_STATS.totalUsers / 1000).toFixed(1)}K+`, label: "Verified Members" },
    { value: `${MOCK_ADMIN_STATS.totalEvents}+`, label: "Events Hosted" },
    { value: `${MOCK_ADMIN_STATS.citiesCount}`, label: "Cities" },
    { value: "4.9★", label: "Avg. Rating" },
  ];

  return (
    <div className="min-h-screen">
      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* BG */}
        <div className="absolute inset-0">
          <img src={heroImg} alt="Saathi Hero" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-midnight-950/60 via-midnight-950/40 to-midnight-950" />
          <div className="absolute inset-0 bg-hero-radial opacity-70" />
        </div>
        {/* Animated orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-saffron-500/10 blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-midnight-400/10 blur-3xl animate-pulse-slow" style={{ animationDelay: "1.5s" }} />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16">
          <div className="max-w-3xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-saffron-400/30 bg-saffron-400/10 mb-6">
              <Shield className="w-4 h-4 text-saffron-400" />
              <span className="text-sm font-semibold text-saffron-300">Aadhaar & PAN Verified Platform</span>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>

            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold text-white leading-tight mb-6">
              Find Your{" "}
              <span className="relative">
                <span className="gradient-text">Tribe.</span>
              </span>
              <br />
              <span className="text-white/70">For Real.</span>
            </h1>

            <p className="text-lg sm:text-xl text-white/60 leading-relaxed mb-8 max-w-xl">
              India's safest social gathering platform. Meet <strong className="text-white/90">verified</strong>, real people at curated
              events across {MOCK_ADMIN_STATS.citiesCount} cities — backed by government-grade identity verification.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link to="/register" className="btn-saffron text-base px-8 py-3.5">
                Join Free
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/events" className="btn-ghost text-base px-8 py-3.5">
                Explore Events
              </Link>
            </div>

            {/* Mini stats */}
            <div className="flex flex-wrap gap-6 mt-10">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <div className="font-display text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-sm text-white/40">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Floating event preview card */}
        <div className="absolute right-8 top-1/2 -translate-y-1/2 hidden xl:block animate-float">
          <div className="glass-card p-4 w-64 shadow-saffron-glow">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-white/50 font-medium">Live Events Nearby</span>
            </div>
            {MOCK_EVENTS.slice(0, 2).map((ev) => (
              <div key={ev.id} className="flex items-center gap-3 py-2.5 border-b border-white/8 last:border-0">
                <img src={ev.image} alt={ev.title} className="w-10 h-10 rounded-lg object-cover" />
                <div>
                  <p className="text-xs font-semibold text-white leading-tight line-clamp-1">{ev.title}</p>
                  <p className="text-[10px] text-saffron-400 mt-0.5 font-medium">{ev.city} · {ev.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className="border-y border-white/8 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { icon: Users, val: `${(MOCK_ADMIN_STATS.totalUsers / 1000).toFixed(1)}K`, label: "Verified Members", color: "text-saffron-400" },
              { icon: Star, val: `${MOCK_ADMIN_STATS.totalEvents}+`, label: "Events Hosted", color: "text-emerald-400" },
              { icon: MapPin, val: `${MOCK_ADMIN_STATS.citiesCount}`, label: "Cities Active", color: "text-blue-400" },
              { icon: Award, val: "98%", label: "Safety Score", color: "text-purple-400" },
            ].map(({ icon: Icon, val, label, color }) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <Icon className={`w-5 h-5 ${color}`} />
                <div className="font-display text-2xl font-bold text-white">{val}</div>
                <div className="text-xs text-white/40">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED EVENTS ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="flex items-center justify-between mb-10">
          <div>
            <p className="text-saffron-400 text-sm font-semibold uppercase tracking-widest mb-2">Happening Now</p>
            <h2 className="section-heading">Featured Events</h2>
          </div>
          <Link to="/events" className="hidden sm:flex items-center gap-2 text-sm text-white/50 hover:text-saffron-400 transition-colors font-medium">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Link to="/events" className="btn-ghost">View All Events</Link>
        </div>
      </section>

      {/* ── HOW TRUST WORKS ── */}
      <section className="bg-white/[0.02] border-y border-white/8 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="text-saffron-400 text-sm font-semibold uppercase tracking-widest mb-2">The Saathi Standard</p>
            <h2 className="section-heading mb-4">Built on Real Identity</h2>
            <p className="text-white/50 max-w-2xl mx-auto text-lg">
              Every member earns a Trust Score through progressive verification — so you always know exactly who you're meeting.
            </p>
          </div>

          {/* Trust Score Visual */}
          <div className="flex flex-col lg:flex-row items-center gap-12 mb-12">
            {/* Score meter */}
            <div className="flex-shrink-0 relative">
              <div className="w-48 h-48 relative">
                <svg className="-rotate-90 w-full h-full">
                  <circle cx="96" cy="96" r="80" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="16" />
                  <circle
                    cx="96" cy="96" r="80"
                    fill="none"
                    stroke="url(#trustGrad)"
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 80}`}
                    strokeDashoffset={`${2 * Math.PI * 80 * 0.05}`}
                  />
                  <defs>
                    <linearGradient id="trustGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#ef4444" />
                      <stop offset="40%" stopColor="#eab308" />
                      <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="font-display text-4xl font-bold text-white">95</div>
                  <div className="text-white/40 text-sm">/100 Trust</div>
                  <div className="text-emerald-400 text-xs font-semibold mt-1">Super Verified</div>
                </div>
              </div>
            </div>

            {/* Steps */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 rounded-xl bg-white/5 border border-white/8">
                <div className="text-white/40 text-xs mb-1">Base Score</div>
                <div className="font-bold text-white">20 pts — Account created</div>
              </div>
              {TRUST_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.label} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/8">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 ${step.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-white">{step.label}</div>
                      <div className="text-xs text-white/40">{step.desc}</div>
                    </div>
                    <div className="text-saffron-400 font-bold text-sm">+{step.points}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="text-center">
            <Link to="/verify" className="btn-saffron inline-flex">
              <Shield className="w-4 h-4" /> Start Verification
            </Link>
          </div>
        </div>
      </section>

      {/* ── CITIES ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-10">
          <p className="text-saffron-400 text-sm font-semibold uppercase tracking-widest mb-2">Where We Are</p>
          <h2 className="section-heading mb-4">Active Cities</h2>
          <p className="text-white/50">Saathi is live in 10 cities, with more launching soon.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-8">
          {CITIES.map((city) => (
            <Link
              key={city}
              to={`/events?city=${city}`}
              className="glass-card-hover p-4 text-center group"
            >
              <div className="text-2xl mb-2">🏙️</div>
              <div className="text-sm font-semibold text-white group-hover:text-saffron-400 transition-colors">{city}</div>
              <div className="text-xs text-white/40 mt-0.5">
                {MOCK_EVENTS.filter((e) => e.city === city).length || Math.floor(Math.random() * 8) + 2} events
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center">
          <p className="text-white/40 text-sm mb-3">Don't see your city? Join the waitlist!</p>
          <button onClick={() => setWaitlistOpen(true)} className="btn-ghost">
            Join Waitlist <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ── COMMUNITY IMAGE ── */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0">
          <img src={communityImg} alt="Saathi community" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-r from-midnight-950 via-midnight-950/80 to-midnight-950/90" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-xl">
            <p className="text-saffron-400 text-sm font-semibold uppercase tracking-widest mb-3">Community First</p>
            <h2 className="section-heading mb-4">Real People, Real Connections</h2>
            <p className="text-white/60 text-lg leading-relaxed mb-8">
              We built Saathi because the internet made it easier to connect but harder to really <em>know</em> someone.
              Every gathering on our platform is a step toward genuine human connection.
            </p>
            <div className="flex flex-wrap gap-3">
              {["No fake profiles", "Small group events", "Government-verified IDs", "Zero catfishing"].map((item) => (
                <div key={item} className="flex items-center gap-1.5 text-sm text-emerald-300">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-10">
          <p className="text-saffron-400 text-sm font-semibold uppercase tracking-widest mb-2">Word from the Tribe</p>
          <h2 className="section-heading">Members Love Saathi</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="glass-card p-6 flex flex-col gap-4">
              <div className="flex text-saffron-400 gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-white/70 text-sm leading-relaxed italic">"{t.quote}"</p>
              <div className="flex items-center gap-3 mt-auto pt-3 border-t border-white/8">
                <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <div className="text-sm font-semibold text-white">{t.name}</div>
                  <div className="text-xs text-white/40">{t.profession} · {t.city}</div>
                </div>
                <div className="ml-auto text-xs font-bold text-emerald-400 border border-emerald-500/30 px-2 py-1 rounded-full bg-emerald-500/10">
                  {t.score}/100
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="glass-card p-10 sm:p-16 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-saffron-500/10 to-midnight-400/5" />
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-saffron-500/5 blur-3xl" />
          <div className="relative z-10">
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-white mb-4">
              Ready to find your tribe?
            </h2>
            <p className="text-white/50 text-lg mb-8 max-w-xl mx-auto">
              Join {(MOCK_ADMIN_STATS.totalUsers / 1000).toFixed(1)}K+ verified professionals already building real connections on Saathi.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link to="/register" className="btn-saffron text-base px-8 py-3.5">
                Get Started Free <Zap className="w-5 h-5" />
              </Link>
              <Link to="/events" className="btn-ghost text-base px-8 py-3.5">
                Browse Events
              </Link>
            </div>
          </div>
        </div>
      </section>

      <WaitlistModal isOpen={waitlistOpen} onClose={() => setWaitlistOpen(false)} />
    </div>
  );
}
