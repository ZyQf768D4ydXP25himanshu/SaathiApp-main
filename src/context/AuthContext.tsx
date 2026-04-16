import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import type { User as SupabaseUser } from "@supabase/supabase-js";

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  phone?: string;
  city?: string;
  profession?: string;
  trust_score: number;
  phone_verified: boolean;
  aadhaar_verified: boolean;
  pan_verified: boolean;
  face_verified: boolean;
  events_attended: number;
  events_hosted: number;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    username: string;
    email: string;
    city: string;
    profession: string;
    password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  getAccessToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function mapProfile(supaUser: SupabaseUser, profile: Record<string, unknown>): AuthUser {
  return {
    id: supaUser.id,
    email: supaUser.email!,
    username: (profile?.username as string) || (supaUser.user_metadata?.username as string) || supaUser.email!.split("@")[0],
    avatar: (profile?.avatar_url as string) || (supaUser.user_metadata?.avatar_url as string),
    phone: profile?.phone as string,
    city: profile?.city as string,
    profession: profile?.profession as string,
    trust_score: (profile?.trust_score as number) ?? 20,
    phone_verified: (profile?.phone_verified as boolean) ?? false,
    aadhaar_verified: (profile?.aadhaar_verified as boolean) ?? false,
    pan_verified: (profile?.pan_verified as boolean) ?? false,
    face_verified: (profile?.face_verified as boolean) ?? false,
    events_attended: (profile?.events_attended as number) ?? 0,
    events_hosted: (profile?.events_hosted as number) ?? 0,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProfile = useCallback(async (supaUser: SupabaseUser): Promise<AuthUser | null> => {
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("*")
      .eq("id", supaUser.id)
      .single();
    if (!profile) return null;
    return mapProfile(supaUser, profile);
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (mounted && session?.user) {
        const profile = await fetchProfile(session.user);
        if (mounted) setUser(profile);
      }
      if (mounted) setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      if (event === "SIGNED_IN" && session?.user) {
        const profile = await fetchProfile(session.user);
        setUser(profile);
        setIsLoading(false);
      } else if (event === "SIGNED_OUT") {
        setUser(null);
        setIsLoading(false);
      } else if (event === "TOKEN_REFRESHED" && session?.user) {
        const profile = await fetchProfile(session.user);
        setUser(profile);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setIsLoading(false);
      throw new Error(error.message);
    }
    // Profile will be fetched via onAuthStateChange
  }, []);

  const register = useCallback(async (data: {
    username: string;
    email: string;
    city: string;
    profession: string;
    password: string;
  }) => {
    setIsLoading(true);
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          username: data.username,
          city: data.city,
          profession: data.profession,
        },
      },
    });
    if (error) {
      setIsLoading(false);
      throw new Error(error.message);
    }
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const profile = await fetchProfile(session.user);
      setUser(profile);
    }
  }, [fetchProfile]);

  const getAccessToken = useCallback(async (): Promise<string | null> => {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token ?? null;
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, refreshProfile, getAccessToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
