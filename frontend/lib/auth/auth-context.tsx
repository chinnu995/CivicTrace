"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { UserProfile, UserRole } from "@/types/civic";
import { DEMO_USERS } from "@/lib/api/mock-data";
import { IS_DEMO_MODE } from "@/lib/api/client";

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isDemoMode: boolean;
  login: (email: string, password: string, roleHint?: UserRole) => Promise<UserProfile>;
  registerCitizen: (name: string, email: string, password: string) => Promise<UserProfile>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = "civictrace_auth_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch {
      // Ignore storage errors
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (
    email: string,
    _password: string,
    roleHint?: UserRole
  ): Promise<UserProfile> => {
    if (IS_DEMO_MODE) {
      const lower = email.toLowerCase();
      let resolvedRole: UserRole = roleHint || "citizen";
      if (lower.includes("admin") || lower.includes("municipal")) {
        resolvedRole = "admin";
      } else if (lower.includes("worker") || lower.includes("field")) {
        resolvedRole = "worker";
      }
      const profile = DEMO_USERS[resolvedRole];
      setUser(profile);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      return profile;
    }
    throw new Error("Live Supabase authentication not yet configured");
  };

  const registerCitizen = async (
    name: string,
    email: string,
    _password: string
  ): Promise<UserProfile> => {
    if (IS_DEMO_MODE) {
      const profile: UserProfile = {
        id: `usr-${Date.now()}`,
        name,
        email,
        role: "citizen",
        joinedAt: new Date().toISOString(),
      };
      setUser(profile);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      return profile;
    }
    throw new Error("Live registration not yet configured");
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isDemoMode: IS_DEMO_MODE,
        login,
        registerCitizen,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
