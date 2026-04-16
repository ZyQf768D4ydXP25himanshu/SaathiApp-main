export const CITIES = [
  "Mumbai",
  "Delhi",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Pune",
  "Kolkata",
  "Ahmedabad",
  "Jaipur",
  "Chandigarh",
];

export const EVENT_CATEGORIES = [
  { value: "networking", label: "Networking", icon: "🤝", color: "bg-blue-500/20 text-blue-300 border-blue-500/30" },
  { value: "social", label: "Social", icon: "🎉", color: "bg-pink-500/20 text-pink-300 border-pink-500/30" },
  { value: "outdoor", label: "Outdoor", icon: "🏕️", color: "bg-green-500/20 text-green-300 border-green-500/30" },
  { value: "cultural", label: "Cultural", icon: "🎭", color: "bg-purple-500/20 text-purple-300 border-purple-500/30" },
  { value: "sports", label: "Sports", icon: "⚽", color: "bg-orange-500/20 text-orange-300 border-orange-500/30" },
  { value: "food", label: "Food & Drinks", icon: "🍜", color: "bg-red-500/20 text-red-300 border-red-500/30" },
  { value: "learning", label: "Learning", icon: "📚", color: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30" },
  { value: "wellness", label: "Wellness", icon: "🧘", color: "bg-teal-500/20 text-teal-300 border-teal-500/30" },
];

export const TRUST_SCORE_BREAKDOWN = {
  base: 20,
  email: 15,
  phone: 15,
  aadhaar: 25,
  pan: 10,
  face: 10,
  activity: 5,
};

export const TRUST_LEVELS = [
  { min: 0, max: 30, label: "Unverified", color: "#ef4444", bgColor: "rgba(239,68,68,0.15)" },
  { min: 31, max: 50, label: "Basic", color: "#f97316", bgColor: "rgba(249,115,22,0.15)" },
  { min: 51, max: 70, label: "Trusted", color: "#eab308", bgColor: "rgba(234,179,8,0.15)" },
  { min: 71, max: 85, label: "Verified", color: "#22c55e", bgColor: "rgba(34,197,94,0.15)" },
  { min: 86, max: 100, label: "Super Verified", color: "#10b981", bgColor: "rgba(16,185,129,0.15)" },
];

export const ADMIN_CREDENTIALS = {
  email: "admin@saathi.in",
  password: "Saathi@Admin2024",
};

export const APP_NAME = "Saathi";
export const APP_TAGLINE = "Find Your Tribe";
export const APP_DESCRIPTION = "India's safest verified social gathering platform for young professionals.";
