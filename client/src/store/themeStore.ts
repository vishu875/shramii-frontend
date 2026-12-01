import { create } from "zustand";

interface ThemeState {
  isDark: boolean;
  toggleTheme: () => void;
}

const initialIsDark =
  typeof window !== "undefined" && window.localStorage.getItem("shramii-theme") === "dark";

export const useThemeStore = create<ThemeState>((set) => ({
  isDark: initialIsDark,
  toggleTheme: () =>
    set((state) => {
      const isDark = !state.isDark;
      window.localStorage.setItem("shramii-theme", isDark ? "dark" : "light");
      document.documentElement.classList.toggle("dark", isDark);
      return { isDark };
    }),
}));
