import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLang } from "../context/LangContext";
import { useBookings } from "../context/BookingContext";
import { usePlannerCount } from "../pages/Itinerary";

export const ASSET_BASE =
  "https://www.gstatic.com/aistudio/starter-apps/assets/luxury-boutique-hotel-showcase/";
export const src = (id) => ASSET_BASE + id + ".webp";
export const num = (n) => String(n).padStart(2, "0");
export function Photo({ id, alt = "", className = "", eager = false, style }) {
  return (
    <figure className={"photo " + className} style={style}>
      <img crossOrigin="anonymous" alt={alt} loading={eager ? "eager" : "lazy"} src={src(id)} />
    </figure>
  );
}
export function Arrow({ deg = 0 }) {
  return (
    <svg
      aria-hidden="true"
      width="26"
      height="18"
      viewBox="0 0 26 18"
      style={{ transform: "rotate(" + deg + "deg)" }}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
    >
      <path d="M0 9h24m-7-7 7 7-7 7" />
    </svg>
  );
}
export function Action({ to, children, solid = false, ...props }) {
  const Tag = to ? Link : "button";
  return (
    <Tag
      to={to}
      className={"label action " + (solid ? "solid" : "")}
      {...props}
    >
      {children}
    </Tag>
  );
}
export function BrandCrest({ size = 26 }) {
  return (
    <svg
      aria-hidden="true"
      className="sora-crest"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
    >
      <circle cx="32" cy="24" r="9.5" fill="var(--vermilion, #c83728)" />
      <path
        d="M14 16 Q32 20 50 16"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M19 21.5 H45 M23.5 19 V34 M40.5 19 V34"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M8 42 L23 30 L32 37.5 L42 28.5 L56 42"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 48 Q20 45.5 27 48 T41 48 T51 48"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeOpacity="0.72"
      />
    </svg>
  );
}
export function Logo() {
  return (
    <svg
      role="img"
      aria-label="SORA"
      className="logo"
      viewBox="0 0 640 104"
      fill="currentColor"
    >
      <text
        x="320"
        y="80"
        textAnchor="middle"
        fontFamily="'Syne Variable', 'Syne', sans-serif"
        fontSize="78"
        fontWeight="600"
        letterSpacing="-1.56"
      >
        SORA
      </text>
    </svg>
  );
}
export function Sun() {
  return (
    <svg
      aria-hidden="true"
      className="sun"
      viewBox="0 0 120 76"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
    >
      {Array.from({ length: 29 }, (_, i) => (
        <path
          key={i}
          transform={"rotate(" + (i * 6 - 84) + " 60 54)"}
          d={"M60 31L60 " + (i % 2 ? 13 + (i % 3) : 2 + (i % 4))}
        />
      ))}
      <path d="M41 54a19 19 0 0 1 38 0M3 55Q10 53 18 55T33 55T48 55T63 55T78 55T93 55T108 55L117 54M17 61Q22 59 30 61T45 61T60 61T75 61T90 61T103 61M31 67q6-2 14 0t15 0t15 0t14 0M48 72q5 1.6 12 0t12 0" />
    </svg>
  );
}
export function Modal({ label, close, children, className = "" }) {
  const { pack } = useLang();
  const ref = useRef();
  useEffect(() => {
    const d = ref.current,
      trigger = document.activeElement;
    d.showModal();
    return () => {
      d.close();
      trigger?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={className}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <button aria-label={pack.ui.dismiss} className="close" onClick={close}>
        <span />
      </button>
      {children}
    </dialog>
  );
}
export function Controls({ i, count, change }) {
  const { pack } = useLang();
  return (
    <div className="controls">
      <span className="count label" aria-live="polite">
        {num(i + 1)}
        <i style={{ "--progress": ((i + 1) / count) * 100 + "%" }} />
        {num(count)}
      </span>
      {[-1, 1].map((v) => (
        <button
          key={v}
          aria-label={v < 0 ? pack.ui.previousPhoto : pack.ui.nextPhoto}
          className="circle"
          onClick={() => change((i + v + count) % count)}
        >
          <Arrow deg={v < 0 ? 180 : 0} />
        </button>
      ))}
    </div>
  );
}
export function useSwipe(step) {
  const start = useRef([]);
  return {
    onTouchStart: (e) =>
      (start.current = [e.touches[0].clientX, e.touches[0].clientY]),
    onTouchEnd: (e) => {
      const dx = start.current[0] - e.changedTouches[0].clientX,
        dy = start.current[1] - e.changedTouches[0].clientY;
      if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.4))
        step(dx > 0 ? 1 : -1);
    },
  };
}
export function Viewer({ photos, captions, index, close }) {
  const [i, set] = useState(index);
  function step(d) {
    set((prev) => (prev + d + photos.length) % photos.length);
  }
  useEffect(() => {
    const key = (e) => {
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [photos.length]);
  return (
    <Modal close={close} label={pack.routes["/gallery"] || "Photographs"} className="viewer">
      <div className="slide" {...useSwipe(step)}>
        <img key={i} crossOrigin="anonymous" alt={captions[i]} src={src(photos[i])} />
      </div>
      <div className="row">
        <em>{captions[i]}</em>
        <Controls i={i} count={photos.length} change={set} />
      </div>
    </Modal>
  );
}
const menuPicByUrl = {
  "/story": "house-3",
  "/rooms": "salon",
  "/dining": "food-0",
  "/wellness": "spa-0",
  "/beach": "swim",
  "/experiences": "trip-0",
  "/destination": "journey-1",
  "/map": "map",
  "/journal": "letters-1",
  "/gallery": "shore-2",
  "/offers": "extra-1",
  "/contact": "trip-3",
  "/reservations": "sunset",
  "/itinerary": "notes-3",
};
const SIDE_ADMIN_LABEL = {
  en: "Admin Portal",
  id: "Portal Admin",
  ja: "管理画面",
  fr: "Portail Admin",
  zh: "管理后台",
};
export function Menu({ close }) {
  const [pic, set] = useState("cover");
  const { routes, pack, lang } = useLang();
  const { stats, isAdminAuth } = useBookings();
  const plannerCount = usePlannerCount();
  const primaryEntries = Object.entries(routes).filter(
    ([url]) => url !== "/" && url !== "/itinerary",
  );
  const adminLabel = SIDE_ADMIN_LABEL[lang] || SIDE_ADMIN_LABEL.en;
  return (
    <Modal close={close} label={pack.ui.index} className="menu">
      <Photo id={pic} key={pic} eager />
      <nav>
        <Link to="/" onClick={close} aria-label="SORA" className="menu-brand-link">
          <BrandCrest size={28} />
          <Logo />
        </Link>
        <div>
          {[primaryEntries.slice(0, 6), primaryEntries.slice(6)].map(
            (group, i) => (
              <div key={i}>
                {group.map(([url, title]) => {
                  const preview = () => set(menuPicByUrl[url] || "cover");
                  return (
                    <Link
                      key={url}
                      to={url}
                      onMouseEnter={preview}
                      onFocus={preview}
                      onClick={close}
                    >
                      {title}
                    </Link>
                  );
                })}
              </div>
            ),
          )}
        </div>
        <div className="menu-actions">
          <Action to="/reservations" solid onClick={close}>
            {pack.ui.reserveSuite}
          </Action>
          <div className="menu-utilities">
            <Link
              to="/itinerary"
              className="menu-util-btn"
              onMouseEnter={() => set("notes-3")}
              onFocus={() => set("notes-3")}
              onClick={close}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 22 26"
                fill={plannerCount > 0 ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.65"
                aria-hidden="true"
              >
                <path d="M4 2h14v21l-7-5-7 5Z" />
              </svg>
              <span>{pack.ui.itineraryPdf}</span>
              {plannerCount > 0 && (
                <em className="menu-util-badge">{plannerCount}</em>
              )}
            </Link>
            <Link
              to="/admin"
              className={"menu-util-btn" + (isAdminAuth ? " is-auth" : "")}
              onClick={close}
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
              <span>{adminLabel}</span>
              {stats.pendingCount > 0 && (
                <i className="menu-util-dot" aria-hidden="true" />
              )}
            </Link>
          </div>
        </div>
      </nav>
    </Modal>
  );
}
export function Footer() {
  const home = useLocation().pathname.replace(/\/+$/, "") === "";
  const { routes, pack } = useLang();
  return (
    <footer>
      <div>
        <Link to="/" aria-label="SORA">
          <Sun />
          <Logo />
        </Link>
        <span className="label">
          {pack.siteTag}
          <br />
          {pack.siteCountry}
        </span>
      </div>
      <nav>
        {Object.entries(routes)
          .slice(1)
          .map(([url, title]) => (
            <Link key={url} to={url}>
              {title}
            </Link>
          ))}
      </nav>
      <div className="footnote">
        <span>{pack.footerNote}</span>
        <button
          onClick={() => {
            const behavior = matchMedia("(prefers-reduced-motion: reduce)")
              .matches
              ? "instant"
              : "smooth";
            if (home) {
              document
                .getElementById("h-stage")
                ?.scrollTo({ left: 0, behavior });
            } else {
              window.scrollTo({ top: 0, behavior });
            }
          }}
        >
          {home ? (
            <>
              <Arrow deg={180} /> {pack.ui.backToStart}
            </>
          ) : (
            <>
              {pack.ui.topOfPage} <Arrow deg={-90} />
            </>
          )}
        </button>
      </div>
    </footer>
  );
}
export function Intro({ kicker, title, children }) {
  return (
    <div className="intro wrap">
      <span className="label">{kicker}</span>
      <h1>{title}</h1>
      {children}
    </div>
  );
}
export function Spread({ pic, title, kicker, children, reverse = false, id }) {
  return (
    <section id={id} className={"spread wrap " + (reverse ? "reverse" : "")}>
      <Photo id={pic} />
      <div>
        <span className="label">{kicker}</span>
        <h2>{title}</h2>
        {children}
      </div>
    </section>
  );
}
export function Banner({ pic, title, kicker, children, className = "" }) {
  return (
    <section className={"banner " + className}>
      <Photo id={pic} eager />
      <div>
        <span className="label">{kicker}</span>
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  );
}
