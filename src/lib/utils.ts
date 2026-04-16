import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { TRUST_LEVELS } from "@/constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getTrustLevel(score: number) {
  return (
    TRUST_LEVELS.find((l) => score >= l.min && score <= l.max) || TRUST_LEVELS[0]
  );
}

export function formatPrice(price: number): string {
  if (price === 0) return "Free";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export function getTimeAgo(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 30) return `${diffDays} days ago`;
  return formatDateShort(dateStr);
}

export function getDaysUntil(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return "Past";
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  return `In ${diffDays} days`;
}

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export function calculateTrustScore(verifications: {
  email: boolean;
  phone: boolean;
  aadhaar: boolean;
  pan: boolean;
  face: boolean;
}, eventsAttended: number): number {
  let score = 20;
  if (verifications.email) score += 15;
  if (verifications.phone) score += 15;
  if (verifications.aadhaar) score += 25;
  if (verifications.pan) score += 10;
  if (verifications.face) score += 10;
  if (eventsAttended >= 5) score += 5;
  return Math.min(score, 100);
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]+/g, "");
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length) + "...";
}
