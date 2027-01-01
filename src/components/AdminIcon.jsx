import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useBookings } from "../context/BookingContext";
import { useLang } from "../context/LangContext";

const ADMIN_LABEL = {
  en: "Admin Portal",
  id: "Masuk Admin",
  ja: "管理画面",
  fr: "Portail Admin",
  zh: "管理后台",
};

export function AdminIcon() {
  const { stats, isAdminAuth } = useBookings();
  const { lang } = useLang();
  const { pathname } = useLocation();
  const active = pathname.startsWith("/admin");
  const label = ADMIN_LABEL[lang] || ADMIN_LABEL.en;

  return (
    <Link
      to="/admin"
      className={
        "sora-admin-btn" +
        (active ? " is-active" : "") +
        (isAdminAuth ? " is-auth" : "")
      }
      aria-label={label}
      title={label}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 2.8 4.5 6v5.4c0 4.6 3.1 8.8 7.5 10 4.4-1.2 7.5-5.4 7.5-10V6L12 2.8Z" />
        <circle cx="12" cy="10.2" r="2.2" />
        <path d="M8.6 15.8a3.8 3.8 0 0 1 6.8 0" />
      </svg>
      {stats.pendingCount > 0 && (
        <span className="sora-admin-dot" aria-hidden="true" />
      )}
    </Link>
  );
}
