import React from "react";
import { useTheme } from "../context/ThemeContext";
import { useLang } from "../context/LangContext";

export function ThemeToggle() {
  const { isNight, toggleTheme } = useTheme();
  const { pack } = useLang();
  const label = isNight ? pack.ui.switchToMorning : pack.ui.switchToNight;

  return (
    <button
      type="button"
      className={"sora-theme-btn" + (isNight ? " is-night" : "")}
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isNight}
      title={label}
    >
      <span className="sora-theme-icons" aria-hidden="true">
        {/* Sun icon (shown in night mode to switch to morning, or subtle crossfade) */}
        <svg
          className="sora-icon-sun"
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4.2" />
          <line x1="12" y1="2.2" x2="12" y2="4.4" />
          <line x1="12" y1="19.6" x2="12" y2="21.8" />
          <line x1="4.93" y1="4.93" x2="6.49" y2="6.49" />
          <line x1="17.51" y1="17.51" x2="19.07" y2="19.07" />
          <line x1="2.2" y1="12" x2="4.4" y2="12" />
          <line x1="19.6" y1="12" x2="21.8" y2="12" />
          <line x1="4.93" y1="19.07" x2="6.49" y2="17.51" />
          <line x1="17.51" y1="6.49" x2="19.07" y2="4.93" />
        </svg>
        {/* Moon icon (shown in morning mode) */}
        <svg
          className="sora-icon-moon"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20.4 14.5A8.5 8.5 0 0 1 9.5 3.6a8.5 8.5 0 1 0 10.9 10.9Z" />
        </svg>
      </span>
    </button>
  );
}
