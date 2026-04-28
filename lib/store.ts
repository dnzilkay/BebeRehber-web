import { create } from "zustand";

interface Baby {
  id: string;
  name: string;
  birthDate: string;
}

interface AppState {
  activeBaby: Baby | null;
  setActiveBaby: (baby: Baby | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeBaby: null,
  setActiveBaby: (baby) => set({ activeBaby: baby }),
}));
