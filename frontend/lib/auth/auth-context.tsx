"use client";

import React, {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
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
const AUTH_CHANGE_EVENT = "civictrace-auth-change";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
  };
}

function getSnapshot(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerSnapshot(): string | null {
  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const rawStored = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const user = useMemo<UserProfile | null>(() => {
    if (!rawStored) return null;
    try {
      return JSON.parse(rawStored) as UserProfile;
    } catch {
      return null;
    }
  }, [rawStored]);

  const login = async (
    email: string,
    password: string,
    roleHint?: UserRole
  ): Promise<UserProfile> => {
    if (!email.trim() || !password) {
      throw new Error("Email and password are required");
    }
    const lower = email.toLowerCase();
    let resolvedRole: UserRole = roleHint || "citizen";
    if (!roleHint) {
      if (lower.includes("admin") || lower.includes("municipal")) {
        resolvedRole = "admin";
      } else if (lower.includes("worker") || lower.includes("field")) {
        resolvedRole = "worker";
      }
    }
    const baseProfile = DEMO_USERS[resolvedRole];
    const profile: UserProfile = {
      ...baseProfile,
      email: email || baseProfile.email,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
    return profile;
  };

  const registerCitizen = async (
    name: string,
    email: string,
    password: string
  ): Promise<UserProfile> => {
    if (!name.trim() || !email.trim() || !password) {
      throw new Error("Name, email, and password are required");
    }
    const profile: UserProfile = {
      id: `usr-${Date.now()}`,
      name,
      email,
      role: "citizen",
      joinedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
    return profile;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: false,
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
