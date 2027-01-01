import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useBookings, BOOKING_STATUSES } from "../context/BookingContext";
import { useLang } from "../context/LangContext";
import { rooms, euro } from "../data/data";
import { date } from "../utils/stay";
import { downloadBookingPDF } from "../utils/bookingPdf";
import { ThemeToggle } from "../components/ThemeToggle";
import { LangToggle } from "../components/LangToggle";
import { Photo, BrandCrest } from "../components/ui";
import { ADMIN_COPY } from "../data/adminCopy";
import { optLabel, statusLabel } from "../data/bookingOptions";

const STATUS_SLUG = {
  Pending: "pending",
  Confirmed: "confirmed",
  "Checked In": "checked-in",
  "Checked Out": "checked-out",
  Cancelled: "cancelled",
};

const STATUS_COLOR = {
  Pending: "#c27d1c",
  Confirmed: "#2b6f5c",
  "Checked In": "#1c566b",
  "Checked Out": "#66706a",
  Cancelled: "#b53f32",
};

function csvCell(v) {
  const s = v === null || v === undefined ? "" : String(v);
  return `"${s.replace(/"/g, '""')}"`;
}

function Icon({ name }) {
  const common = {
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  switch (name) {
    case "overview":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "bookings":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="17" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      );
    case "suites":
      return (
        <svg {...common}>
          <path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6" />
          <path d="M2 18h20M6 10V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3" />
        </svg>
      );
    case "guests":
      return (
        <svg {...common}>
          <circle cx="9" cy="8" r="3.5" />
          <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
          <circle cx="17.5" cy="9" r="2.5" />
          <path d="M16 14.5a5 5 0 0 1 5.5 5" />
        </svg>
      );
    case "download":
      return (
        <svg {...common}>
          <path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5M4 19h16" />
        </svg>
      );
    case "print":
      return (
        <svg {...common}>
          <path d="M6 9V3h12v6" />
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <rect x="6" y="14" width="12" height="7" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    case "logout":
      return (
        <svg {...common}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="m16 17 5-5-5-5M21 12H9" />
        </svg>
      );
    case "globe":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
      );
    case "menu":
      return (
        <svg {...common}>
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      );
    case "close":
      return (
        <svg {...common}>
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      );
    case "trash":
      return (
        <svg {...common}>
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
        </svg>
      );
    case "refresh":
      return (
        <svg {...common}>
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
        </svg>
      );
    default:
      return null;
  }
}

export function Admin() {
  const {
    bookings,
    stats,
    updateStatus,
    updateNotes,
    deleteBooking,
    resetDemoBookings,
    isAdminAuth,
    adminLogin,
    adminLogout,
  } = useBookings();
  const { lang, locale } = useLang();
  const t = ADMIN_COPY[lang] || ADMIN_COPY.en;
  const stLabel = (st) => statusLabel(lang, st);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginErr, setLoginErr] = useState("");

  const [tab, setTab] = useState("overview"); // overview | bookings | suites | guests
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedId, setSelectedId] = useState(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);
  const [toast, setToast] = useState(""); // message string
  const [toastKind, setToastKind] = useState("ok"); // ok | err
  const [pendingDelete, setPendingDelete] = useState(null); // booking object
  const [confirmReset, setConfirmReset] = useState(false);
  const [pdfBusyId, setPdfBusyId] = useState("");

  const selectedBooking = useMemo(
    () => bookings.find((b) => b.id === selectedId) || null,
    [bookings, selectedId],
  );

  useEffect(() => {
    if (selectedBooking) {
      setNoteDraft(selectedBooking.adminNotes || "");
      setNoteSaved(false);
    }
  }, [selectedBooking?.id]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") {
        setSelectedId(null);
        setPendingDelete(null);
        setConfirmReset(false);
        setSidebarOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const showToast = (msg, kind = "ok") => {
    setToastKind(kind);
    setToast(msg);
  };

  const fmtDate = (iso) => (iso ? date(iso, undefined, locale) : "-");

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = bookings.filter((b) => {
      if (statusFilter !== "ALL" && b.status !== statusFilter) return false;
      if (!q) return true;
      const g = b.guest || {};
      const hay = [
        b.id,
        b.roomName,
        b.status,
        g.fullName,
        g.email,
        g.phone,
        g.country,
        g.idNumber,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
    const sorted = [...list];
    if (sortBy === "checkin") {
      sorted.sort((a, b) => String(a.checkIn).localeCompare(String(b.checkIn)));
    } else if (sortBy === "total") {
      sorted.sort((a, b) => (b.total || 0) - (a.total || 0));
    } else {
      sorted.sort((a, b) =>
        String(b.createdAt || "").localeCompare(String(a.createdAt || "")),
      );
    }
    return sorted;
  }, [bookings, search, statusFilter, sortBy]);

  const suiteStats = useMemo(() => {
    return rooms.map((r) => {
      const related = bookings.filter((b) => b.roomSlug === r.slug);
      const active = related.filter((b) => b.status !== "Cancelled");
      const revenue = active.reduce((s, b) => s + (b.total || 0), 0);
      const checkedIn = related.some((b) => b.status === "Checked In");
      const reserved = related.some(
        (b) => b.status === "Confirmed" || b.status === "Pending",
      );
      return {
        ...r,
        bookingCount: active.length,
        revenue,
        liveStatus: checkedIn ? "occupied" : reserved ? "reserved" : "available",
      };
    });
  }, [bookings]);

  const maxSuiteRevenue = useMemo(
    () => Math.max(1, ...suiteStats.map((s) => s.revenue)),
    [suiteStats],
  );

  const guestDirectory = useMemo(() => {
    const map = new Map();
    const q = search.trim().toLowerCase();
    for (const b of bookings) {
      const g = b.guest || {};
      const key = (g.email || g.fullName || b.id).toLowerCase();
      const prev = map.get(key) || {
        key,
        fullName: `${g.title || ""} ${g.fullName || "Guest"}`.trim(),
        email: g.email || "-",
        phone: `${g.phoneCode || ""} ${g.phone || ""}`.trim() || "-",
        country: g.country || "-",
        idDoc: `${g.idType || "ID"}: ${g.idNumber || "-"}`,
        dietary: new Set(),
        visits: 0,
        nights: 0,
        spent: 0,
        lastSuite: b.roomName,
        lastDate: b.checkIn || "",
      };
      if (b.status !== "Cancelled") {
        prev.visits += 1;
        prev.nights += b.nights || 0;
        prev.spent += b.total || 0;
      }
      if ((b.checkIn || "") >= prev.lastDate) {
        prev.lastDate = b.checkIn || "";
        prev.lastSuite = b.roomName;
      }
      (g.dietary || []).forEach((d) => prev.dietary.add(d));
      map.set(key, prev);
    }
    return [...map.values()]
      .filter((g) => {
        if (!q) return true;
        return [g.fullName, g.email, g.country, g.lastSuite]
          .join(" ")
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => b.spent - a.spent);
  }, [bookings, search]);

  function handleLogin(e) {
    e.preventDefault();
    if (adminLogin(email, password)) {
      setLoginErr("");
    } else {
      setLoginErr(t.loginErr);
    }
  }

  function handleFillDemo() {
    setEmail("admin@sora-sanctuary.example");
    setPassword("sora2027");
    setLoginErr("");
  }

  async function handlePdf(b) {
    setPdfBusyId(b.id);
    try {
      await downloadBookingPDF(b);
      showToast(t.pdfDone, "ok");
    } catch (err) {
      console.error("Admin PDF error:", err);
      showToast(t.pdfErr, "err");
    } finally {
      setPdfBusyId("");
    }
  }

  function handleExportCsv() {
    const header = [
      "Booking ID",
      "Status",
      "Guest Name",
      "Email",
      "Phone",
      "Country",
      "ID Type",
      "ID Number",
      "Suite",
      "Check-In",
      "Check-Out",
      "Nights",
      "Adults",
      "Kids",
      "Arrival Time",
      "Purpose",
      "Bed Preference",
      "Station Pickup",
      "Dietary",
      "Total USD",
      "Special Requests",
      "Admin Notes",
    ];
    const rows = bookings.map((b) => {
      const g = b.guest || {};
      return [
        b.id,
        b.status,
        `${g.title || ""} ${g.fullName || ""}`.trim(),
        g.email || "",
        `${g.phoneCode || ""} ${g.phone || ""}`.trim(),
        g.country || "",
        g.idType || "",
        g.idNumber || "",
        b.roomName,
        b.checkIn,
        b.checkOut,
        b.nights,
        b.adults,
        b.kids,
        g.arrivalTime || "",
        g.purpose || "",
        g.bedPref || "",
        g.pickup || "",
        (g.dietary || []).join("; "),
        b.total,
        g.specialRequests || "",
        b.adminNotes || "",
      ]
        .map(csvCell)
        .join(",");
    });
    const csv = [header.map(csvCell).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "SORA-Reservations.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(t.csvDone, "ok");
  }

  function handleSaveNotes() {
    if (!selectedBooking) return;
    updateNotes(selectedBooking.id, noteDraft);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2000);
  }

  function handleConfirmDelete() {
    if (!pendingDelete) return;
    const id = pendingDelete.id;
    deleteBooking(id);
    if (selectedId === id) setSelectedId(null);
    setPendingDelete(null);
  }

  function handleConfirmReset() {
    resetDemoBookings();
    setConfirmReset(false);
    setSelectedId(null);
    showToast(t.resetDone, "ok");
  }

  if (!isAdminAuth) {
    return (
      <div className="adm-login-page">
        <div className="adm-login-tools">
          <LangToggle />
          <ThemeToggle />
        </div>
        <div className="adm-login-card">
          <div className="adm-login-brand">
            <BrandCrest size={28} />
            <span className="adm-wordmark">SORA</span>
            <span className="adm-brand-sub">{t.brandSub}</span>
          </div>
          <h1>{t.loginTitle}</h1>
          <p className="adm-login-sub">{t.loginSub}</p>

          <form onSubmit={handleLogin} className="adm-login-form" noValidate>
            <label>
              {t.email}
              <input
                type="email"
                required
                autoComplete="username"
                placeholder="admin@sora-sanctuary.example"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              {t.password}
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {loginErr && (
              <div className="adm-login-err" role="alert">
                {loginErr}
              </div>
            )}
            <button type="submit" className="action solid adm-login-submit">
              {t.signIn}
            </button>
          </form>

          <div className="adm-demo-box">
            <div>
              <strong>{t.demoCreds}:</strong>{" "}
              <code>admin@sora-sanctuary.example</code> · <code>sora2027</code>
            </div>
            <button type="button" className="text" onClick={handleFillDemo}>
              {t.fillDemo}
            </button>
          </div>

          <Link to="/" className="adm-back-link">
            ← {t.backSite}
          </Link>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: "overview", label: t.navOverview, icon: "overview" },
    {
      id: "bookings",
      label: t.navBookings,
      icon: "bookings",
      badge: stats.pendingCount,
    },
    { id: "suites", label: t.navSuites, icon: "suites" },
    { id: "guests", label: t.navGuests, icon: "guests" },
  ];

  const tabTitle = navItems.find((n) => n.id === tab)?.label || t.navOverview;

  return (
    <div className="adm-shell">
      {sidebarOpen && (
        <div
          className="adm-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={"adm-sidebar" + (sidebarOpen ? " is-open" : "")}>
        <div className="adm-side-head">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <BrandCrest size={24} />
            <div>
              <div className="adm-wordmark">SORA</div>
              <div className="adm-brand-sub">{t.brandSub}</div>
            </div>
          </div>
          <button
            type="button"
            className="adm-icon-btn adm-mobile-only"
            aria-label={t.closeMenu}
            onClick={() => setSidebarOpen(false)}
          >
            <Icon name="close" />
          </button>
        </div>

        <nav className="adm-nav" aria-label={t.brandSub}>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={"adm-nav-item" + (tab === item.id ? " is-active" : "")}
              onClick={() => {
                setTab(item.id);
                setSidebarOpen(false);
              }}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {item.badge > 0 && (
                <em className="adm-nav-badge">{item.badge}</em>
              )}
            </button>
          ))}
        </nav>

        <div className="adm-side-foot">
          <div className="adm-user-pill">
            <span className="adm-avatar" aria-hidden="true">S</span>
            <div>
              <strong>{t.adminRole}</strong>
              <small>admin@sora-sanctuary.example</small>
            </div>
          </div>
          <Link to="/" className="adm-nav-item">
            <Icon name="globe" />
            <span>{t.toWebsite}</span>
          </Link>
          <button type="button" className="adm-nav-item" onClick={adminLogout}>
            <Icon name="logout" />
            <span>{t.logout}</span>
          </button>
        </div>
      </aside>

      <div className="adm-main">
        <header className="adm-topbar no-print">
          <div className="adm-topbar-left">
            <button
              type="button"
              className="adm-icon-btn adm-mobile-only"
              aria-label={t.openMenu}
              onClick={() => setSidebarOpen(true)}
            >
              <Icon name="menu" />
            </button>
            <div>
              <h1 className="adm-page-title">{tabTitle}</h1>
            </div>
          </div>

          <div className="adm-topbar-right">
            <div className="adm-search">
              <Icon name="search" />
              <input
                type="search"
                placeholder={t.searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label={t.searchPlaceholder}
              />
            </div>
            <LangToggle />
            <ThemeToggle />
            <button
              type="button"
              className="adm-btn"
              onClick={() => setConfirmReset(true)}
              title={t.resetDemo}
            >
              <Icon name="refresh" />
              <span className="adm-hide-sm">{t.resetDemo}</span>
            </button>
            <button
              type="button"
              className="adm-btn adm-btn-solid"
              onClick={handleExportCsv}
            >
              <Icon name="download" />
              <span className="adm-hide-sm">{t.exportCsv}</span>
            </button>
          </div>
        </header>

        {toast && (
          <div
            className={"adm-toast" + (toastKind === "err" ? " is-err" : "")}
            role="status"
          >
            {toastKind === "ok" ? "✓ " : ""}{toast}
          </div>
        )}

        <div className="adm-content">
          <div className="adm-mobile-search">
            <Icon name="search" />
            <input
              type="search"
              placeholder={t.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label={t.searchPlaceholder}
            />
          </div>
          {tab === "overview" && (
            <>
              <div className="adm-kpi-grid">
                <div className="adm-kpi">
                  <span>{t.kpiRevenue}</span>
                  <strong>{euro(stats.revenue)}</strong>
                  <small>{stats.totalNights} {t.activeSuffix}</small>
                </div>
                <div className="adm-kpi">
                  <span>{t.kpiBookings}</span>
                  <strong>{stats.totalBookings}</strong>
                  <small>{stats.confirmedCount} {stLabel("Confirmed")}</small>
                </div>
                <div className="adm-kpi">
                  <span>{t.kpiCheckedIn}</span>
                  <strong>{stats.checkedInCount}</strong>
                  <small>{stats.occupiedRooms} {t.ofSuites}</small>
                </div>
                <div className="adm-kpi is-accent">
                  <span>{t.kpiPending}</span>
                  <strong>{stats.pendingCount}</strong>
                  <small>{t.actionRequired}</small>
                </div>
                <div className="adm-kpi">
                  <span>{t.kpiOccupancy}</span>
                  <strong>{stats.occupancyPct}%</strong>
                  <small>{stats.occupiedRooms} / {rooms.length}</small>
                </div>
                <div className="adm-kpi">
                  <span>{t.kpiAvg}</span>
                  <strong>{euro(stats.avgStayValue)}</strong>
                  <small>{stats.checkedOutCount} {stLabel("Checked Out")}</small>
                </div>
              </div>

              <div className="adm-charts">
                <section className="adm-panel">
                  <div className="adm-panel-head">
                    <h2>{t.chartRevenue}</h2>
                  </div>
                  <div className="adm-bars">
                    {suiteStats.map((s) => {
                      const pct = Math.max(
                        s.revenue > 0 ? 4 : 0,
                        Math.round((s.revenue / maxSuiteRevenue) * 100),
                      );
                      return (
                        <div className="adm-bar-row" key={s.slug}>
                          <div className="adm-bar-label">
                            <strong>{s.name}</strong>
                            <span>{s.bookingCount} {t.bookingsCount}</span>
                          </div>
                          <div className="adm-bar-track">
                            <div
                              className="adm-bar-fill"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="adm-bar-val">{euro(s.revenue)}</div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="adm-panel">
                  <div className="adm-panel-head">
                    <h2>{t.chartStatus}</h2>
                  </div>
                  <div className="adm-status-stack" aria-hidden="true">
                    {BOOKING_STATUSES.map((st) => {
                      const count = bookings.filter((b) => b.status === st).length;
                      if (!count) return null;
                      const pct = (count / Math.max(1, bookings.length)) * 100;
                      return (
                        <span
                          key={st}
                          style={{
                            width: `${pct}%`,
                            backgroundColor: STATUS_COLOR[st],
                          }}
                        />
                      );
                    })}
                  </div>
                  <div className="adm-status-legend">
                    {BOOKING_STATUSES.map((st) => {
                      const count = bookings.filter((b) => b.status === st).length;
                      const pct = bookings.length
                        ? Math.round((count / bookings.length) * 100)
                        : 0;
                      return (
                        <button
                          key={st}
                          type="button"
                          className="adm-legend-item"
                          onClick={() => {
                            setStatusFilter(st);
                            setTab("bookings");
                          }}
                        >
                          <span
                            className="adm-dot"
                            style={{ backgroundColor: STATUS_COLOR[st] }}
                          />
                          <span className="adm-legend-name">{stLabel(st)}</span>
                          <strong>{count}</strong>
                          <small>{pct}%</small>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>

              <section className="adm-panel">
                <div className="adm-panel-head">
                  <h2>{t.recentTitle}</h2>
                  <button
                    type="button"
                    className="text"
                    onClick={() => setTab("bookings")}
                  >
                    {t.viewAll} →
                  </button>
                </div>
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>{t.colCode}</th>
                        <th>{t.colGuest}</th>
                        <th>{t.colSuite}</th>
                        <th>{t.colDates}</th>
                        <th>{t.colTotal}</th>
                        <th>{t.colStatus}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.slice(0, 5).map((b) => (
                        <tr
                          key={b.id}
                          className="adm-row-click"
                          onClick={() => setSelectedId(b.id)}
                        >
                          <td className="adm-mono">{b.id}</td>
                          <td>
                            <strong>{b.guest?.fullName}</strong>
                            <small className="adm-cell-sub">{optLabel(lang, "countries", b.guest?.country)}</small>
                          </td>
                          <td>
                            {b.roomName}
                            <small className="adm-cell-sub">
                              {b.nights} {t.nightsUnit} · {b.adults + (b.kids || 0)} {t.guestsUnit}
                            </small>
                          </td>
                          <td>{fmtDate(b.checkIn)}</td>
                          <td className="adm-num">{euro(b.total)}</td>
                          <td>
                            <span className={`adm-badge adm-badge-${STATUS_SLUG[b.status]}`}>
                              {stLabel(b.status)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {tab === "bookings" && (
            <section className="adm-panel">
              <div className="adm-toolbar">
                <div className="adm-filter-tabs" role="tablist">
                  <button
                    type="button"
                    className={"adm-tab" + (statusFilter === "ALL" ? " is-active" : "")}
                    onClick={() => setStatusFilter("ALL")}
                  >
                    {t.filterAll} ({bookings.length})
                  </button>
                  {BOOKING_STATUSES.map((st) => {
                    const c = bookings.filter((b) => b.status === st).length;
                    return (
                      <button
                        key={st}
                        type="button"
                        className={"adm-tab" + (statusFilter === st ? " is-active" : "")}
                        onClick={() => setStatusFilter(st)}
                      >
                        {stLabel(st)} ({c})
                      </button>
                    );
                  })}
                </div>
                <select
                  className="adm-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label={t.sortAria}
                >
                  <option value="newest">{t.sortNewest}</option>
                  <option value="checkin">{t.sortCheckIn}</option>
                  <option value="total">{t.sortTotal}</option>
                </select>
              </div>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>{t.colCode}</th>
                      <th>{t.colGuest}</th>
                      <th>{t.colSuite}</th>
                      <th>{t.colDates}</th>
                      <th>{t.colTotal}</th>
                      <th>{t.colStatus}</th>
                      <th>{t.colAction}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="adm-empty">
                          {t.emptyBookings}
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((b) => (
                        <tr key={b.id}>
                          <td className="adm-mono">{b.id}</td>
                          <td>
                            <strong>{b.guest?.title} {b.guest?.fullName}</strong>
                            <small className="adm-cell-sub">
                              {b.guest?.email} · {optLabel(lang, "countries", b.guest?.country)}
                            </small>
                          </td>
                          <td>
                            <strong>{b.roomName}</strong>
                            <small className="adm-cell-sub">
                              {b.nights} {t.nightsUnit} · {b.adults}A{b.kids ? ` ${b.kids}C` : ""}
                            </small>
                          </td>
                          <td>
                            {fmtDate(b.checkIn)}
                            <small className="adm-cell-sub">→ {fmtDate(b.checkOut)}</small>
                          </td>
                          <td className="adm-num">{euro(b.total)}</td>
                          <td>
                            <select
                              className={`adm-status-select adm-badge-${STATUS_SLUG[b.status]}`}
                              value={b.status}
                              aria-label={`${t.colStatus} ${b.id}`}
                              onChange={(e) => updateStatus(b.id, e.target.value)}
                            >
                              {BOOKING_STATUSES.map((st) => (
                                <option key={st} value={st}>{stLabel(st)}</option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <div className="adm-actions">
                              <button
                                type="button"
                                className="adm-act-btn"
                                onClick={() => setSelectedId(b.id)}
                              >
                                {t.btnDetail}
                              </button>
                              <button
                                type="button"
                                className="adm-act-btn"
                                disabled={pdfBusyId === b.id}
                                onClick={() => handlePdf(b)}
                              >
                                {pdfBusyId === b.id ? "..." : t.btnPdf}
                              </button>
                              <button
                                type="button"
                                className="adm-act-btn is-danger"
                                aria-label={`${t.btnDelete} ${b.id}`}
                                onClick={() => setPendingDelete(b)}
                              >
                                <Icon name="trash" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "suites" && (
            <div className="adm-suite-grid">
              {suiteStats.map((s) => (
                <article className="adm-suite-card" key={s.slug}>
                  <div className="adm-suite-media">
                    <Photo id={s.photos[0]} />
                    <span className={`adm-suite-pill is-${s.liveStatus}`}>
                      {s.liveStatus === "occupied"
                        ? t.suiteOccupied
                        : s.liveStatus === "reserved"
                          ? t.suiteReserved
                          : t.suiteAvailable}
                    </span>
                  </div>
                  <div className="adm-suite-body">
                    <div className="adm-suite-top">
                      <h3>{s.name}</h3>
                      <strong>{euro(s.rate)}/nt</strong>
                    </div>
                    <p className="adm-suite-meta">
                      {s.size} m² · {s.max} {t.maxGuests} · {s.view}
                    </p>
                    <div className="adm-suite-foot">
                      <span>
                        {s.bookingCount} {t.bookingsCount}
                      </span>
                      <strong>{euro(s.revenue)}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {tab === "guests" && (
            <section className="adm-panel">
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>{t.colGuest}</th>
                      <th>{t.labelPhone}</th>
                      <th>{t.labelId}</th>
                      <th>{t.labelDietary}</th>
                      <th>{t.guestVisits}</th>
                      <th>{t.guestNights}</th>
                      <th>{t.guestSpent}</th>
                      <th>{t.guestLastSuite}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {guestDirectory.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="adm-empty">
                          {t.guestEmpty}
                        </td>
                      </tr>
                    ) : (
                      guestDirectory.map((g) => (
                        <tr key={g.key}>
                          <td>
                            <strong>{g.fullName}</strong>
                            <small className="adm-cell-sub">{g.email} · {optLabel(lang, "countries", g.country)}</small>
                          </td>
                          <td>{g.phone}</td>
                          <td className="adm-mono">{g.idDoc}</td>
                          <td>
                            {[...g.dietary].length ? (
                              <div className="adm-tags">
                                {[...g.dietary].map((d) => (
                                  <span className="adm-tag" key={d}>{optLabel(lang, "dietary", d)}</span>
                                ))}
                              </div>
                            ) : (
                              <span className="adm-muted">—</span>
                            )}
                          </td>
                          <td className="adm-num">{g.visits}</td>
                          <td className="adm-num">{g.nights}</td>
                          <td className="adm-num"><strong>{euro(g.spent)}</strong></td>
                          <td>{g.lastSuite}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Booking Detail Drawer */}
      {selectedBooking && (
        <div
          className="adm-modal-backdrop no-print"
          role="dialog"
          aria-modal="true"
          aria-label={t.detailTitle}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedId(null);
          }}
        >
          <div className="adm-drawer">
            <div className="adm-drawer-head">
              <div>
                <span className="adm-mono">{selectedBooking.id}</span>
                <h2>{selectedBooking.guest?.title} {selectedBooking.guest?.fullName}</h2>
              </div>
              <button
                type="button"
                className="adm-icon-btn"
                aria-label={t.closeMenu}
                onClick={() => setSelectedId(null)}
              >
                <Icon name="close" />
              </button>
            </div>

            <div className="adm-drawer-bar">
              <select
                className={`adm-status-select adm-badge-${STATUS_SLUG[selectedBooking.status]}`}
                value={selectedBooking.status}
                onChange={(e) => updateStatus(selectedBooking.id, e.target.value)}
              >
                {BOOKING_STATUSES.map((st) => (
                  <option key={st} value={st}>{stLabel(st)}</option>
                ))}
              </select>
              <button
                type="button"
                className="adm-btn adm-btn-solid"
                disabled={pdfBusyId === selectedBooking.id}
                onClick={() => handlePdf(selectedBooking)}
              >
                <Icon name="download" />
                {t.downloadPdf}
              </button>
              <button
                type="button"
                className="adm-btn"
                onClick={() => window.print()}
              >
                <Icon name="print" />
                {t.printVoucher}
              </button>
            </div>

            <div className="adm-drawer-body">
              <div className="adm-detail-block">
                <h3>{t.secGuest}</h3>
                <dl className="adm-dl">
                  <div>
                    <dt>{t.labelEmail}</dt>
                    <dd>{selectedBooking.guest?.email || "-"}</dd>
                  </div>
                  <div>
                    <dt>{t.labelPhone}</dt>
                    <dd>{selectedBooking.guest?.phoneCode} {selectedBooking.guest?.phone}</dd>
                  </div>
                  <div>
                    <dt>{t.labelCountry}</dt>
                    <dd>{optLabel(lang, "countries", selectedBooking.guest?.country) || "-"}</dd>
                  </div>
                  <div>
                    <dt>{t.labelId}</dt>
                    <dd>{optLabel(lang, "idTypes", selectedBooking.guest?.idType)}: {selectedBooking.guest?.idNumber}</dd>
                  </div>
                  <div>
                    <dt>{t.labelEmergency}</dt>
                    <dd>
                      {selectedBooking.guest?.emergencyName
                        ? `${selectedBooking.guest.emergencyName} (${selectedBooking.guest.emergencyPhone || "-"})`
                        : "-"}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="adm-detail-block">
                <h3>{t.secStay}</h3>
                <dl className="adm-dl">
                  <div>
                    <dt>{t.colSuite}</dt>
                    <dd>{selectedBooking.roomName} ({selectedBooking.roomSize} m²)</dd>
                  </div>
                  <div>
                    <dt>{t.colDates}</dt>
                    <dd>
                      {fmtDate(selectedBooking.checkIn)} → {fmtDate(selectedBooking.checkOut)} ({selectedBooking.nights} {t.nightsUnit})
                    </dd>
                  </div>
                  <div>
                    <dt>{t.labelArrival}</dt>
                    <dd>{selectedBooking.guest?.arrivalTime || "15:00"} JST</dd>
                  </div>
                  <div>
                    <dt>{t.labelPurpose}</dt>
                    <dd>{optLabel(lang, "purposes", selectedBooking.guest?.purpose) || "-"}</dd>
                  </div>
                  <div>
                    <dt>{t.labelBed}</dt>
                    <dd>{optLabel(lang, "beds", selectedBooking.guest?.bedPref) || "-"}</dd>
                  </div>
                  <div>
                    <dt>{t.labelPickup}</dt>
                    <dd>{optLabel(lang, "pickups", selectedBooking.guest?.pickup) || "-"}</dd>
                  </div>
                  <div>
                    <dt>{t.labelDietary}</dt>
                    <dd>
                      {selectedBooking.guest?.dietary?.length
                        ? selectedBooking.guest.dietary.map((d) => optLabel(lang, "dietary", d)).join(", ")
                        : t.none}
                    </dd>
                  </div>
                  <div className="adm-dl-full">
                    <dt>{t.labelRequests}</dt>
                    <dd>{selectedBooking.guest?.specialRequests || t.none}</dd>
                  </div>
                </dl>
              </div>

              <div className="adm-detail-block">
                <h3>{t.secBilling}</h3>
                <div className="adm-bill">
                  <div>
                    <span>{t.labelBase} ({selectedBooking.roomName})</span>
                    <strong>{euro(selectedBooking.roomBase || selectedBooking.total)}</strong>
                  </div>
                  {selectedBooking.discount > 0 && (
                    <div className="adm-bill-disc">
                      <span>{t.labelDiscount}</span>
                      <strong>−{euro(selectedBooking.discount)}</strong>
                    </div>
                  )}
                  {(selectedBooking.extras || []).map((x) => (
                    <div key={x.id}>
                      <span>{x.title}</span>
                      <strong>
                        {x.complimentary || !x.price ? t.labelIncluded : euro(x.price)}
                      </strong>
                    </div>
                  ))}
                  <div>
                    <span>{t.labelBreakfast}</span>
                    <span>{t.labelIncluded}</span>
                  </div>
                  <div>
                    <span>{t.labelTax}</span>
                    <span>{t.labelIncluded}</span>
                  </div>
                  <div className="adm-bill-total">
                    <span>{t.labelGrandTotal}</span>
                    <strong>{euro(selectedBooking.total)}</strong>
                  </div>
                </div>
              </div>

              <div className="adm-detail-block">
                <h3>{t.secNotes}</h3>
                <textarea
                  rows="3"
                  className="adm-textarea"
                  placeholder={t.notesPlaceholder}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                />
                <div className="adm-note-actions">
                  <button
                    type="button"
                    className="adm-btn adm-btn-solid"
                    onClick={handleSaveNotes}
                  >
                    {t.saveNotes}
                  </button>
                  {noteSaved && <span className="adm-saved">✓ {t.notesSaved}</span>}
                </div>
              </div>

              <div className="adm-drawer-danger">
                <button
                  type="button"
                  className="adm-act-btn is-danger"
                  onClick={() => setPendingDelete(selectedBooking)}
                >
                  <Icon name="trash" />
                  {t.btnDelete}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Printable Voucher Mirror (visible only during window.print() from Admin) */}
      {selectedBooking && (
        <div className="bv-card printable-voucher adm-print-only" aria-hidden="true">
          <div className="bv-head">
            <div>
              <div className="bv-brand">SORA</div>
              <div className="bv-sub">HIGHLAND SANCTUARY · HAKONE, JAPAN</div>
              <div className="bv-addr">
                Sengokuhara 1240, 250-0404 Hakone, Kanagawa · stays@sora-sanctuary.example
              </div>
            </div>
            <div className="bv-code-box">
              <span className="bv-code-k">{t.voucherBadge}</span>
              <strong className="bv-code-v">{selectedBooking.id}</strong>
              <span className="bv-status-pill">{stLabel(selectedBooking.status)}</span>
            </div>
          </div>
          <div className="bv-accent-bar" />
          <div className="bv-strip">
            <div>
              <span>{t.checkInLabel}</span>
              <strong>{fmtDate(selectedBooking.checkIn)}</strong>
              <small>{t.from15}</small>
            </div>
            <div>
              <span>{t.checkOutLabel}</span>
              <strong>{fmtDate(selectedBooking.checkOut)}</strong>
              <small>{t.until11}</small>
            </div>
            <div>
              <span>{t.durationLabel}</span>
              <strong>{selectedBooking.nights} {t.nightsUnit}</strong>
              <small>{selectedBooking.adults}A{selectedBooking.kids ? ` · ${selectedBooking.kids}C` : ""}</small>
            </div>
            <div>
              <span>{t.suiteLabel}</span>
              <strong>{selectedBooking.roomName}</strong>
              <small>{selectedBooking.roomSize} m²</small>
            </div>
          </div>
          <div className="bv-section">
            <h4>{t.secGuest}</h4>
            <div className="bv-grid">
              <div><span>{t.guestLabel}</span><strong>{selectedBooking.guest?.title} {selectedBooking.guest?.fullName}</strong></div>
              <div><span>{t.labelEmail}</span><strong>{selectedBooking.guest?.email}</strong></div>
              <div><span>{t.labelPhone}</span><strong>{selectedBooking.guest?.phoneCode} {selectedBooking.guest?.phone}</strong></div>
              <div><span>{t.labelCountry}</span><strong>{optLabel(lang, "countries", selectedBooking.guest?.country)}</strong></div>
              <div><span>{t.labelId}</span><strong>{optLabel(lang, "idTypes", selectedBooking.guest?.idType)}: {selectedBooking.guest?.idNumber}</strong></div>
              <div><span>{t.labelArrival}</span><strong>{selectedBooking.guest?.arrivalTime} JST</strong></div>
            </div>
          </div>
          <div className="bv-section">
            <h4>{t.secBilling}</h4>
            <div className="bv-total">
              <span>{t.labelGrandTotal}</span>
              <strong>{euro(selectedBooking.total)}</strong>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {pendingDelete && (
        <div className="adm-modal-backdrop no-print" role="alertdialog" aria-modal="true">
          <div className="adm-confirm">
            <h3>{t.confirmDelete} {pendingDelete.id}?</h3>
            <p>
              {pendingDelete.guest?.fullName} · {pendingDelete.roomName}
            </p>
            <div className="adm-confirm-actions">
              <button
                type="button"
                className="adm-btn"
                onClick={() => setPendingDelete(null)}
              >
                {t.confirmCancel}
              </button>
              <button
                type="button"
                className="adm-btn adm-btn-danger"
                onClick={handleConfirmDelete}
              >
                {t.confirmYes}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Demo Confirmation Dialog */}
      {confirmReset && (
        <div className="adm-modal-backdrop no-print" role="alertdialog" aria-modal="true">
          <div className="adm-confirm">
            <h3>{t.resetDemo}</h3>
            <p>{t.confirmReset}</p>
            <div className="adm-confirm-actions">
              <button
                type="button"
                className="adm-btn"
                onClick={() => setConfirmReset(false)}
              >
                {t.confirmCancel}
              </button>
              <button
                type="button"
                className="adm-btn adm-btn-solid"
                onClick={handleConfirmReset}
              >
                {t.confirmResetYes}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
