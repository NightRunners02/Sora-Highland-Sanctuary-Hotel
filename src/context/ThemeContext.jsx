import React, { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("sora_theme") || "morning";
    } catch {
      return "morning";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("sora_theme", theme);
    } catch {}
    const root = document.documentElement;
    root.classList.add("theme-transitioning");
    if (theme === "night") {
      root.classList.add("night-mode");
    } else {
      root.classList.remove("night-mode");
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "night" ? "#111614" : "#faf7ef");
    }
    const timer = setTimeout(() => {
      root.classList.remove("theme-transitioning");
    }, 650);
    return () => clearTimeout(timer);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "morning" ? "night" : "morning"));
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
