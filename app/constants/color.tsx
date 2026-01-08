// app/constants/color.ts
import { Appearance } from "react-native";

export const DarkTheme = {
  background: "#0B1220",
  surface: "#121A2A",
  card: "#18223A",

  text: "#EAF0FF",
  mutedText: "#8FA1C7",

  primary: "#2563EB",
  accent: "#FACC15",

  success: "#16A34A",
  warning: "#FACC15",
  danger: "#EF4444",

  border: "#1E293B",
  tabBar: "#0B1220",
  headerBackground: "#0B1220",

  gradients: {
    primary: ["#2563EB", "#1D4ED8"],
    accent: ["#FACC15", "#F59E0B"],
    card: ["#18223A", "#121A2A"],
  },
};

export const LightTheme = {
  background: "#F8FAFF",
  surface: "#FFFFFF",
  card: "#FFFFFF",

  text: "#0F172A",
  mutedText: "#64748B",

  primary: "#2563EB",
  accent: "#FACC15",

  success: "#16A34A",
  warning: "#FACC15",
  danger: "#DC2626",

  border: "#E2E8F0",
  tabBar: "#FFFFFF",
  headerBackground: "#FFFFFF",

  gradients: {
    primary: ["#3B82F6", "#2563EB"],
    accent: ["#FACC15", "#F59E0B"],
    card: ["#FFFFFF", "#F1F5F9"],
  },
};

export type ThemeType = typeof DarkTheme;

export const Themes = {
  dark: DarkTheme,
  light: LightTheme,
};

export type ThemeMode = "light" | "dark" | "system";

// 🔥 SYSTEM THEME RESOLVER
export const getSystemTheme = (): ThemeType => {
  const scheme = Appearance.getColorScheme();
  return scheme === "dark" ? DarkTheme : LightTheme;
};
