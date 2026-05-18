import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface Baby {
  id: string;
  name: string;
  birthDate: string;
  avatar?: string;
  /**
   * Bebek owner'ının plan'ı. Co-parent (kendi plan'ı Free) bir Premium owner
   * bebeği için Premium UI'ı açabilsin diye sunuluyor.
   */
  ownerPlan: "free" | "premium";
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
  babies: Baby[] | null;
  activeBabyId: string | null;
  token: string | null;
  setUser: (user: User | null) => void;
  setBabies: (babies: Baby[]) => void;
  setActiveBabyId: (id: string | null) => void;
  setToken: (token: string | null) => void;
  setSession: (params: { user: User; token: string }) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      babies: null,
      activeBabyId: null,
      token: null,
      setUser: (user) => set({ user }),
      setBabies: (babies) => {
        const current = get().activeBabyId;
        const stillExists = current && babies.some((b) => b.id === current);
        const nextActive = stillExists
          ? current
          : babies[0]?.id ?? null;
        set({ babies, activeBabyId: nextActive });
      },
      setActiveBabyId: (id) => set({ activeBabyId: id }),
      setToken: (token) => set({ token }),
      setSession: ({ user, token }) =>
        set({ user, token, babies: null, activeBabyId: null }),
      logout: () =>
        set({ user: null, token: null, babies: null, activeBabyId: null }),
    }),
    {
      name: "beberehber-session",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        activeBabyId: state.activeBabyId,
      }),
    }
  )
);

export function useActiveBaby(): Baby | null {
  return useAppStore((s) => {
    if (!s.babies || s.activeBabyId === null) return null;
    return s.babies.find((b) => b.id === s.activeBabyId) ?? null;
  });
}
