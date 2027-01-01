import React, { useEffect, useRef, useState } from "react";
import { useLang } from "../context/LangContext";

export function LangToggle() {
  const { lang, setLang, languages, pack } = useLang();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const current = languages.find((l) => l.code === lang) || languages[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function handleSelect(code) {
    setOpen(false);
    if (code !== lang) setLang(code);
  }

  return (
    <div className={"sora-lang" + (open ? " is-open" : "")} ref={wrapRef}>
      <button
        type="button"
        className="sora-lang-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={pack.ui.changeLanguage}
        title={pack.ui.changeLanguage}
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9.5" />
          <path d="M2.5 12h19" />
          <path d="M12 2.5a14.5 14.5 0 0 1 0 19a14.5 14.5 0 0 1 0-19Z" />
        </svg>
        <span className="sora-lang-code">{current.short}</span>
        <svg
          className="sora-lang-caret"
          width="10"
          height="10"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2.5 4.5 6 8l3.5-3.5" />
        </svg>
      </button>

      {open && (
        <ul
          className="sora-lang-menu"
          role="listbox"
          aria-label={pack.ui.changeLanguage}
        >
          {languages.map((item) => {
            const active = item.code === lang;
            return (
              <li key={item.code} role="option" aria-selected={active}>
                <button
                  type="button"
                  className={"sora-lang-option" + (active ? " is-active" : "")}
                  onClick={() => handleSelect(item.code)}
                >
                  <span className="sora-lang-opt-short">{item.short}</span>
                  <span className="sora-lang-opt-label">{item.label}</span>
                  {active && (
                    <svg
                      className="sora-lang-check"
                      width="13"
                      height="13"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M3 8.5 6.5 12 13 4.5" />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
