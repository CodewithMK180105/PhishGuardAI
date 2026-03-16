"use client";

import { useTheme } from "@/hooks/useTheme";

export function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="fixed bottom-24 right-6 z-40 p-3 rounded-full bg-white/5 border border-white/10 text-gray-400 hover:text-primary hover:border-primary/30 backdrop-blur-md shadow-xl transition-all hover:scale-110 active:scale-95 group"
    >
      <div className="relative h-6 w-6">
        <span className={`material-symbols-outlined absolute inset-0 transition-all duration-500 ${isDark ? "rotate-0 opacity-100" : "rotate-90 opacity-0"}`}>
          light_mode
        </span>
        <span className={`material-symbols-outlined absolute inset-0 transition-all duration-500 ${!isDark ? "rotate-0 opacity-100" : "-rotate-90 opacity-0"}`}>
          dark_mode
        </span>
      </div>
      <div className="absolute right-full mr-3 px-2 py-1 rounded bg-background-dark border border-white/10 text-[8px] font-mono tracking-widest text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
        TOGGLE THEME
      </div>
    </button>
  );
}
