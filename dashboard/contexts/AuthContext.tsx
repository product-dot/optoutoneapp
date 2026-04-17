"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "@/lib/auth";

type MeUser = {
  user_id: string;
  email: string;
  display_name: string;
  role: "owner" | "member";
  household_id: string | null;
};

type AuthContextValue = {
  user: MeUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
  logout: () => void;
  setSessionToken: (token: string, user: MeUser) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

function meUrl(): string {
  if (API_BASE) return `${API_BASE}/api/v1/auth/me`;
  return "/api/v1/auth/me";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MeUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const t = getAccessToken();
    if (!t) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const r = await fetch(meUrl(), {
        headers: { Authorization: `Bearer ${t}` },
      });
      if (!r.ok) {
        clearAccessToken();
        setUser(null);
        setLoading(false);
        return;
      }
      const data = (await r.json()) as {
        user_id: string;
        email: string;
        display_name: string;
        role: "owner" | "member";
        household_id: string | null;
      };
      setUser({
        user_id: data.user_id,
        email: data.email,
        display_name: data.display_name,
        role: data.role,
        household_id: data.household_id,
      });
    } catch {
      clearAccessToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const logout = useCallback(() => {
    clearAccessToken();
    setUser(null);
  }, []);

  const setSessionToken = useCallback((token: string, u: MeUser) => {
    setAccessToken(token);
    setUser(u);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      refresh,
      logout,
      setSessionToken,
    }),
    [user, loading, refresh, logout, setSessionToken]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
