import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface Baby {
  id: string;
  name: string;
  birthDate: string;
  avatar?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  plan: "free" | "premium";
  role: "user" | "admin";
}

interface AppState {
  user: User | null;
  activeBaby: Baby | null;
  token: string | null;
  hydrated: boolean;
  setUser: (user: User | null) => void;
  setActiveBaby: (baby: Baby | null) => void;
  setToken: (token: string | null) => void;
  setSession: (params: { user: User; token: string; baby?: Baby | null }) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      activeBaby: null,
      token: null,
      hydrated: false,
      setUser: (user) => set({ user }),
      setActiveBaby: (baby) => set({ activeBaby: baby }),
      setToken: (token) => set({ token }),
      setSession: ({ user, token, baby }) =>
        set({ user, token, activeBaby: baby ?? null }),
      logout: () => set({ user: null, token: null, activeBaby: null }),
    }),
    {
      name: "beberehber-session",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        activeBaby: state.activeBaby,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) state.hydrated = true;
      },
    }
  )
);
