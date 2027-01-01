import React, { createContext, useContext, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { rooms, extras, guides, euro } from "../data/data";
import { Action, Arrow, Photo } from "../components/ui";
import { useLang } from "../context/LangContext";

export const choices = [
  ...rooms.map((r) => ({
    id: r.slug,
    title: r.name,
    pic: r.photos[0],
    url: r.url,
    group: "Stay",
    line: r.view + " · from " + euro(r.rate) + " a night",
  })),
  ...extras.map((e, i) => ({
    ...e,
    group: i < 3 ? "Excursions" : i === 3 ? "Onsen" : "Table",
    line: e.time + " · " + euro(e.price),
    url: i < 3 ? "/experiences" : i === 3 ? "/wellness" : "/dining#dinner",
  })),
  {
    id: "terrace",
    title: "Tea Pavilion",
    group: "Table",
    line: "Morning tea & breakfast from 07:30 · Included",
    url: "/dining#breakfast",
    pic: "food-0",
  },
  {
    id: "bar",
    title: "Sora Tea Lounge",
    group: "Table",
    line: "Evening tea & sake from 17:00 · À la carte",
    url: "/dining#bar",
    pic: "food-1",
  },
  {
    id: "beach",
    title: "Cedar Grove & Zen Deck",
    group: "Nature",
    line: "Daily · Included",
    url: "/beach",
    pic: "shore-2",
  },
  {
    id: "baths",
    title: "The Onsen Sanctuary",
    group: "Onsen",
    line: "Daily mineral hot springs · Included",
    url: "/wellness",
    pic: "spa-0",
  },
  ...guides.map((g) => ({ ...g, group: "Highlands", id: g.slug })),
];

const groups = ["Stay", "Excursions", "Table", "Onsen", "Nature", "Highlands"];
const context = createContext();
const byId = (id) => choices.find((c) => c.id === id);
const key = "sora.itinerary.v1";

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved) && saved.length > 0)
      return saved.filter(
        (v, i) =>
          v &&
          byId(v.id) &&
          Number.isInteger(v.day) &&
          v.day > 0 &&
          v.day <= 30 &&
          saved.findIndex((s) => s?.id === v.id) === i,
      );
  } catch {}
  // Default with a curated sample so guests immediately see a plan and can print or save PDF
  return [
    { id: "hinoki", day: 1 },
    { id: "walk", day: 1 },
    { id: "baths", day: 2 },
    { id: "pesto", day: 2 },
    { id: "supper", day: 2 },
    { id: "hakone-shrine", day: 3 },
  ];
}

export function Planner({ children }) {
  const [items, set] = useState(load),
    [temporary, flag] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch {
      flag(true);
    }
  }, [items]);

  const list = items
    .map((v, idx) => ({ ...byId(v.id), ...v, idx }))
    .filter((v) => !!v.title)
    .sort((a, b) =>
      a.group === "Stay" ? -1 : b.group === "Stay" ? 1 : a.day - b.day,
    );

  function toggle(id) {
    if (list.some((v) => v.id === id)) set(items.filter((v) => v.id !== id));
    else
      set([
        ...items.filter(
          (v) => byId(id).group !== "Stay" || byId(v.id).group !== "Stay",
        ),
        { id, day: 1 },
      ]);
  }

  function schedule(item, day) {
    set(items.map((c) => (c.id === item.id ? { ...c, day } : c)));
  }

  function move(a, b) {
    const copy = [...items];
    [copy[a.idx], copy[b.idx]] = [copy[b.idx], copy[a.idx]];
    set(copy);
  }

  function loadSample() {
    set([
      { id: "hinoki", day: 1 },
      { id: "walk", day: 1 },
      { id: "baths", day: 2 },
      { id: "pesto", day: 2 },
      { id: "supper", day: 2 },
      { id: "hakone-shrine", day: 3 },
    ]);
  }

  function clear() {
    set([]);
  }

  return (
    <context.Provider
      value={{ list, toggle, schedule, move, temporary, loadSample, clear }}
    >
      {children}
    </context.Provider>
  );
}

export function usePlannerCount() {
  const ctx = useContext(context);
  return ctx?.list?.length || 0;
}

function Ribbon({ filled }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 22 26"
      width="18"
      height="22"
      stroke="currentColor"
      strokeWidth="1.45"
      fill={filled ? "currentColor" : "none"}
    >
      <path d="M4 2h14v21l-7-5-7 5Z" />
    </svg>
  );
}

export function PlannerLink() {
  const { list } = useContext(context);
  const { pack } = useLang();
  return (
    <Link
      to="/itinerary"
      aria-label={pack.ui.itineraryPdf + ", " + list.length}
      className="label mydays"
      title={pack.ui.itineraryPdf}
    >
      <Ribbon filled={!!list.length} />
      <span>{pack.ui.itineraryPdf}</span>
      {list.length > 0 && <b>{list.length}</b>}
    </Link>
  );
}

export function Save({ id, compact = false }) {
  const { list, toggle } = useContext(context);
  const { pack } = useLang();
  const saved = list.some((v) => v.id === id);
  const replace =
    !saved && byId(id)?.group === "Stay" && list.some((v) => v.group === "Stay");
  return (
    <button
      className={"save " + (compact ? "compact" : "")}
      aria-pressed={saved}
      aria-label={
        (saved ? pack.ui.savedToDays : replace ? pack.ui.swapSavedSuite : pack.ui.saveToDays) +
        " — " +
        (byId(id)?.title || id)
      }
      onClick={() => toggle(id)}
    >
      <Ribbon filled={saved} />
      {!compact &&
        (saved
          ? pack.ui.savedToDays
          : replace
            ? pack.ui.swapSavedSuite
            : pack.ui.saveToDays)}
    </button>
  );
}

export function Itinerary() {
  const { list, schedule, move, temporary, loadSample, clear } =
    useContext(context);
  const { pack, getRoom, getExtra, getGuide, routes } = useLang();
  const ip = pack.itineraryPage;
  const [busy, working] = useState(false),
    [failed, warn] = useState(false),
    [success, setSuccess] = useState(false);

  const localizeItem = (c) => {
    if (!c) return c;
    if (c.group === "Stay") {
      const r = getRoom(c.id);
      return r
        ? { ...c, title: r.name, line: r.view + " · " + pack.ui.from + " " + euro(r.rate) + " " + pack.ui.aNight }
        : c;
    }
    if (c.group === "Highlands") {
      const g = getGuide(c.id);
      return g ? { ...c, title: g.title, line: g.line } : c;
    }
    if (c.id === "terrace") return { ...c, title: pack.diningPage.venues[0].title };
    if (c.id === "bar") return { ...c, title: pack.diningPage.venues[1].title };
    if (c.id === "beach") return { ...c, title: pack.beachPage.title };
    if (c.id === "baths") return { ...c, title: pack.wellnessPage.title };
    const ex = getExtra(c.id);
    return ex ? { ...c, title: ex.title, line: ex.time + " · " + euro(ex.price) } : c;
  };
  const localizedChoices = choices.map(localizeItem);
  const localizedList = list.map(localizeItem);

  const qs = new URLSearchParams({ plan: "1" });
  for (const c of list)
    qs.append(c.group === "Stay" ? "room" : c.price ? "add" : "visit", c.id);

  const amount = list.reduce((s, v) => s + (v.price || 0), 0);

  async function download() {
    working(true);
    warn(false);
    setSuccess(false);
    try {
      const { makePDF } = await import("../utils/postcard");
      await makePDF(localizedList);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      console.error(err);
      warn(true);
    } finally {
      working(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  return (
    <section className="itinerary">
      {/* Print-only brand banner for browser PDF export */}
      <div className="print-only-banner" aria-hidden="true">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "2px solid #273d36", paddingBottom: "12px", marginBottom: "24px" }}>
          <div>
            <h1 style={{ fontFamily: "serif", fontSize: "28px", margin: "0 0 4px", letterSpacing: "0.05em" }}>SORA HIGHLAND SANCTUARY</h1>
            <p style={{ margin: 0, fontSize: "14px", color: "#555" }}>{pack.siteTag} · {pack.siteCountry} · {ip.title}</p>
          </div>
          <div style={{ textAlign: "right", fontSize: "13px" }}>
            <strong>{localizedList.length} {ip.selected}</strong> · {ip.pricedExtras}: {euro(amount)}
          </div>
        </div>
      </div>

      <div className="ed-s2-head">
        <div className="ed-folio-sm">
          {ip.folio1}
          <br />
          {ip.folio2}
        </div>
        <div className="ed-s2-title">
          <h1 className="ed-display">{ip.title}</h1>
        </div>
        <div className="ed-num">{String(localizedList.length).padStart(2, "0")}</div>
      </div>

      <div className="ed-meta">
        <span>
          {ip.savedEntries}<strong>{localizedList.length} {ip.selected}</strong>
        </span>
        <span>
          {ip.pricedExtras}<strong>{euro(amount)}</strong>
        </span>
        <span>
          {ip.storage}<strong>{temporary ? ip.sessionOnly : ip.savedOnDevice}</strong>
        </span>
        <span>
          {ip.schedule}<strong>{ip.flexArrival}</strong>
        </span>
      </div>

      {/* Prominent PDF Print & Download Action Bar */}
      <div className="itinerary-actions-bar" role="region" aria-label={ip.downloadPdf}>
        <div className="itinerary-actions-group">
          <button
            type="button"
            className="action solid"
            disabled={busy}
            onClick={download}
          >
            {busy ? ip.generatingPdf : ip.downloadPdf}
          </button>
          <button
            type="button"
            className="action"
            onClick={handlePrint}
          >
            {ip.printPdf}
          </button>
        </div>

        <div className="itinerary-preset-group">
          {localizedList.length === 0 ? (
            <button
              type="button"
              className="action"
              onClick={loadSample}
            >
              {ip.loadSample}
            </button>
          ) : (
            <button
              type="button"
              className="text"
              onClick={clear}
              style={{ fontSize: "12px", opacity: 0.75 }}
            >
              {ip.clearAll} ({localizedList.length})
            </button>
          )}
        </div>
      </div>

      {success && (
        <div role="status" className="itin-banner itin-banner-ok">
          ✓ {ip.pdfSuccess}
        </div>
      )}

      {failed && (
        <div role="alert" className="itin-banner itin-banner-err">
          {ip.pdfFail}{" "}
          <button
            className="text"
            style={{ fontWeight: "bold", textDecoration: "underline" }}
            onClick={handlePrint}
          >
            {ip.printPdf}
          </button>
        </div>
      )}

      <div className="bookgrid">
        <div>
          {!localizedList.length && (
            <div className="blank">
              <Photo id="notes-3" />
              <h3>{ip.emptyTitle}</h3>
              <p>{ip.emptyCopy}</p>
              <div style={{ display: "flex", gap: "12px", marginTop: "16px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="action solid"
                  onClick={loadSample}
                >
                  {ip.loadSample}
                </button>
                <button
                  type="button"
                  className="action"
                  onClick={download}
                >
                  {ip.downloadPdf}
                </button>
              </div>
            </div>
          )}

          {localizedList.map((item, i) => (
            <React.Fragment key={item.id + "-" + i}>
              {(i === 0 ||
                localizedList[i - 1]?.day !== item.day ||
                localizedList[i - 1]?.group === "Stay") && (
                <h3>
                  {item.group === "Stay"
                    ? ip.chosenSuite
                    : ip.day + " " + (item.day || 1)}
                </h3>
              )}
              <div className="planLine">
                <Link to={item.url}>
                  <Photo id={item.pic} alt={item.title} />
                </Link>
                <div>
                  <Link to={item.url}>
                    <h3>{item.title}</h3>
                  </Link>
                  <small>{item.line}</small>
                  {item.group !== "Stay" && (
                    <div className="arrange">
                      <select
                        aria-label={ip.day + " — " + item.title}
                        value={item.day || 1}
                        onChange={(e) => schedule(item, +e.target.value)}
                      >
                        {Array.from({ length: 30 }, (_, j) => (
                          <option key={j} value={j + 1}>
                            {ip.day} {j + 1}
                          </option>
                        ))}
                      </select>
                      {[-1, 1].map((d) => (
                        <button
                          key={d}
                          disabled={
                            localizedList[i + d]?.day !== item.day ||
                            localizedList[i + d]?.group === "Stay"
                          }
                          aria-label={
                            (d < 0 ? "↑ " : "↓ ") + item.title
                          }
                          onClick={() => move(list[i], list[i + d])}
                        >
                          <Arrow deg={d * 90} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <Save compact id={item.id} />
              </div>
            </React.Fragment>
          ))}

          {localizedList.length > 0 && (
            <div className="export">
              <div className="row">
                <h3>{ip.pricedExtras}</h3>
                <h3>{euro(amount)}</h3>
              </div>
              <p>{ip.extrasNote}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
                <Action solid to={"/reservations?" + qs}>
                  {ip.carryToBooking}
                </Action>
                <button
                  className="action"
                  disabled={busy}
                  onClick={download}
                >
                  {busy ? ip.generatingPdf : ip.downloadPdf}
                </button>
                <button
                  className="text"
                  onClick={handlePrint}
                >
                  {ip.printSheet}
                </button>
              </div>
            </div>
          )}
        </div>

        <aside>
          <h3>{ip.directory}</h3>
          <p>{ip.directoryCopy}</p>
          {groups.map((group) => (
            <div className="ed-open-block" key={group}>
              <div className="ed-open-title">{ip.groups[group] || group}</div>
              {localizedChoices
                .filter((c) => c.group === group)
                .map((c) => (
                  <div className="row" key={c.id}>
                    <Link to={c.url}>
                      {c.title}
                      {c.price ? " · " + euro(c.price) : ""}
                    </Link>
                    <Save compact id={c.id} />
                  </div>
                ))}
            </div>
          ))}
        </aside>
      </div>
    </section>
  );
}

export function VisitSummary({ q, length }) {
  const { list } = useContext(context);
  const { pack, routes, getGuide, getExtra } = useLang();
  if (!q.has("plan")) return null;
  const visits = q
    .getAll("visit")
    .map(byId)
    .filter((c) => c && !c.price && c.group !== "Stay")
    .map((c) => {
      if (c.group === "Highlands") return getGuide(c.id) || c;
      if (c.id === "terrace") return { ...c, title: pack.diningPage.venues[0].title };
      if (c.id === "bar") return { ...c, title: pack.diningPage.venues[1].title };
      if (c.id === "beach") return { ...c, title: pack.beachPage.title };
      if (c.id === "baths") return { ...c, title: pack.wellnessPage.title };
      return getExtra(c.id) || c;
    });
  const tooLong = length && list.some((c) => c.day > length + 1);
  return (
    <div className="visit">
      <Link className="text" to="/itinerary">
        {routes["/itinerary"]}
      </Link>
      {visits.length > 0 && (
        <p>{pack.itineraryPage.savedEntries} · {visits.map((v) => v.title).join(", ")}</p>
      )}
      {!!tooLong && <p>{pack.itineraryPage.extrasNote}</p>}
    </div>
  );
}
