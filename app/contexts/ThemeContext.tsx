// app/contexts/ThemeContext.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { Appearance } from "react-native";
import {
  ThemeMode,
  ThemeType,
  Themes,
  getSystemTheme,
} from "../constants/color";

interface ThemeContextType {
  theme: ThemeType;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [themeMode, setThemeModeState] = useState<ThemeMode>("system");
  const [theme, setTheme] = useState<ThemeType>(getSystemTheme());

  useEffect(() => {
    loadTheme();
  }, []);

  useEffect(() => {
    applyTheme(themeMode);

    // Listen to system theme change
    const subscription = Appearance.addChangeListener(() => {
      if (themeMode === "system") {
        setTheme(getSystemTheme());
      }
    });

    return () => subscription.remove();
  }, [themeMode]);

  const loadTheme = async () => {
    const savedTheme = await AsyncStorage.getItem("themeMode");
    if (savedTheme) {
      setThemeModeState(savedTheme as ThemeMode);
    }
  };

  const applyTheme = async (mode: ThemeMode) => {
    let selectedTheme: ThemeType;

    if (mode === "system") {
      selectedTheme = getSystemTheme();
    } else {
      selectedTheme = Themes[mode];
    }

    setTheme(selectedTheme);
    setThemeModeState(mode);
    await AsyncStorage.setItem("themeMode", mode);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeMode,
        setThemeMode: applyTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};
