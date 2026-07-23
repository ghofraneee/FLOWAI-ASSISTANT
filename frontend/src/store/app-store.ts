"use client";

import { create } from "zustand";

type AppState = {
  isBootstrapped: boolean;
  setBootstrapped: (value: boolean) => void;
};

/**
 * Global client store scaffold.
 * Feature-specific slices will be added under features/ later.
 */
export const useAppStore = create<AppState>((set) => ({
  isBootstrapped: false,
  setBootstrapped: (value) => set({ isBootstrapped: value }),
}));
