export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  city: string;
  profession: string;
  bio?: string;
  avatar?: string;
  trustScore: number;
  verifications: {
    email: boolean;
    phone: boolean;
    aadhaar: boolean;
    pan: boolean;
    face: boolean;
  };
  eventsAttended: number;
  eventsHosted: number;
  joinedAt: string;
  isAdmin?: boolean;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  city: string;
  venue: string;
  date: string;
  time: string;
  duration: string;
  capacity: number;
  attendees: number;
  price: number;
  isFree: boolean;
  minTrustScore: number;
  host: {
    id: string;
    name: string;
    avatar?: string;
    trustScore: number;
    profession: string;
  };
  tags: string[];
  image?: string;
  status: "upcoming" | "ongoing" | "completed" | "cancelled";
  createdAt: string;
}

export type EventCategory =
  | "networking"
  | "social"
  | "outdoor"
  | "cultural"
  | "sports"
  | "food"
  | "learning"
  | "wellness";

export interface Booking {
  id: string;
  eventId: string;
  userId: string;
  status: "confirmed" | "pending" | "cancelled" | "waitlisted";
  paymentStatus: "paid" | "pending" | "refunded" | "free";
  amount: number;
  createdAt: string;
}

export interface WaitlistEntry {
  id: string;
  name: string;
  email: string;
  city: string;
  createdAt: string;
}

export interface AdminStats {
  totalUsers: number;
  verifiedUsers: number;
  totalEvents: number;
  activeEvents: number;
  totalBookings: number;
  revenue: number;
  waitlistCount: number;
  citiesCount: number;
}

export type VerificationStep = "phone" | "aadhaar" | "pan" | "face";

export interface TrustScoreBreakdown {
  base: number;
  email: number;
  phone: number;
  aadhaar: number;
  pan: number;
  face: number;
  activity: number;
  total: number;
}
