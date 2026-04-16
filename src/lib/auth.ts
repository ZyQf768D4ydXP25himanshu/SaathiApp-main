import type { User } from "@/types";
import { MOCK_USERS } from "@/lib/mockData";
import { ADMIN_CREDENTIALS } from "@/constants";
import { calculateTrustScore } from "@/lib/utils";

// Admin-specific storage (kept for backward compat with AdminRoute)

const STORAGE_KEY = "saathi_user";
const ADMIN_KEY = "saathi_admin";

export function getStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function storeUser(user: User): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function removeUser(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function getStoredAdmin(): boolean {
  return localStorage.getItem(ADMIN_KEY) === "true";
}

export function storeAdmin(): void {
  localStorage.setItem(ADMIN_KEY, "true");
}

export function removeAdmin(): void {
  localStorage.removeItem(ADMIN_KEY);
}

export function mockLogin(email: string, _password: string): User | null {
  const found = MOCK_USERS.find((u) => u.email === email && !u.isAdmin);
  if (found) {
    storeUser(found);
    return found;
  }
  return null;
}

export function mockRegister(data: {
  name: string;
  email: string;
  city: string;
  profession: string;
  password: string;
}): User {
  const newUser: User = {
    id: `u_${Date.now()}`,
    name: data.name,
    email: data.email,
    city: data.city,
    profession: data.profession,
    trustScore: 35,
    verifications: { email: true, phone: false, aadhaar: false, pan: false, face: false },
    eventsAttended: 0,
    eventsHosted: 0,
    joinedAt: new Date().toISOString().split("T")[0],
    isAdmin: false,
  };
  storeUser(newUser);
  return newUser;
}

export function adminLogin(email: string, password: string): boolean {
  if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
    storeAdmin();
    return true;
  }
  return false;
}

export function adminLogout(): void {
  removeAdmin();
}

export function updateUserVerification(
  user: User,
  field: keyof User["verifications"]
): User {
  const updated: User = {
    ...user,
    verifications: { ...user.verifications, [field]: true },
  };
  updated.trustScore = calculateTrustScore(updated.verifications, updated.eventsAttended);
  storeUser(updated);
  return updated;
}
