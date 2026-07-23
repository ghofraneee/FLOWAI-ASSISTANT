"use client";

import { create } from "zustand";

import type { User } from "@/types/auth";

type AuthState = {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  setSession: (user: User, accessToken: string) => void;
  clearSession: () => void;
  setHydrated: (value: boolean) => void;
};

/**
 * Access token lives in memory only (XSS-resistant vs localStorage).
 * Refresh token is an httpOnly cookie set by the API.
 */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isHydrated: false,
  setSession: (user, accessToken) =>
    set({
      user,
      accessToken,
      isAuthenticated: true,
    }),
  clearSession: () =>
    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
    }),
  setHydrated: (value) => set({ isHydrated: value }),
}));
