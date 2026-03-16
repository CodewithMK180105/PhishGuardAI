"use client";

import { useThemeContext } from "@/context/ThemeContext";

export function useTheme() {
  const context = useThemeContext();
  return context;
}
