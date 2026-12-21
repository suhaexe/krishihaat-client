"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { apiFetch, getStoredToken, setStoredToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { User } from "@/types";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  refreshAuth: () => Promise<User | null>;
  logout: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function resolveSession(): Promise<{
  token: string | null;
  user: User | null;
}> {
  const existingToken = getStoredToken();
  if (existingToken) {
    try {
      const me = await apiFetch<{ success: boolean; user: User }>(
        "/api/users/me",
        {
          auth: true,
        },
      );
      return { token: existingToken, user: me.user };
    } catch {
      setStoredToken(null);
    }
  }

  try {
    const res = await apiFetch<{ success: boolean; token: string; user: User }>(
      "/api/auth/token",
      { method: "POST", sameOrigin: true },
    );
    setStoredToken(res.token);
    return { token: res.token, user: res.user };
  } catch {
    setStoredToken(null);
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async (): Promise<User | null> => {
    const result = await resolveSession();
    setToken(result.token);
    setUser(result.user);
    setLoading(false);
    return result.user;
  }, []);

  useEffect(() => {
    let active = true;
    resolveSession().then((result) => {
      if (!active) return;
      setToken(result.token);
      setUser(result.user);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      // Clear local state even if network sign-out fails
    }
    setStoredToken(null);
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, loading, refreshAuth, logout, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
