import { Save } from "./Itinerary";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Action,
  Photo,
  Viewer,
  Modal,
  Controls,
  num,
} from "../components/ui";
import { euro } from "../data/data";
import { today, plus, stay } from "../utils/stay";
import { useLang } from "../context/LangContext";

export function Rooms() {
  const { rooms, pack } = useLang();
  const rp = pack.roomsPage;
  const [filter, set] = useState("All");
  const filterLabels = {
    All: pack.ui.all,
    Rooms: pack.ui.roomsFilter,
    Suites: pack.ui.suitesFilter,
    "For four": pack.ui.forFour,
  };
  const visible = rooms.filter(
    (r) =>
      filter === "All" ||
      (filter === "Rooms" && r.i < 3) ||
      (filter === "Suites" && r.i >= 3) ||
      (filter === "For four" && r.max === 4),
  );
  const [hovered, setHovered] = useState(rooms[0].slug);
  const preview = visible.find((r) => r.slug === hovered) || visible[0];

  return (
    <div className="ed-page">
      <div className="ed-dir">
        <aside className="ed-dir-rail">
          <div>
            <div className="ed-folio">SORA</div>
            <div className="ed-folio">{rp.railSub}</div>
          </div>
          <div className="ed-dir-filters" role="group" aria-label={rp.railSub}>
            {["All", "Rooms", "Suites", "For four"].map((f) => (
              <button key={f} aria-pressed={filter === f} onClick={() => set(f)}>
                {filterLabels[f]}
              </button>
            ))}
          </div>
          <div className="ed-copy">
            <p>{rp.intro}</p>
          </div>
          {preview && (
            <Link to={preview.url} className="ed-dir-preview">
              <Photo
                key={preview.slug}
                id={preview.photos[0]}
                alt={preview.captions[0]}
                eager
              />
              <figcaption>
                {num(preview.i + 1)} · {preview.name} — {preview.view}
              </figcaption>
            </Link>
          )}
        </aside>

        <section className="ed-dir-list" aria-label={rp.railSub}>
          {visible.map((r) => (
            <Link
              key={r.slug}
              to={r.url}
              className="ed-dir-row"
              onMouseEnter={() => setHovered(r.slug)}
              onFocus={() => setHovered(r.slug)}
            >
              <div>
                <span className="ed-dir-name">{r.name}</span>
                <span className="ed-dir-sub">
                  {r.size} m² · {pack.ui.upTo} {r.max} · {r.view} · {pack.ui.from} {euro(r.rate)} {pack.ui.aNight}
                </span>
              </div>
              <span className="ed-dir-index">{num(r.i + 1)}</span>
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}

function Plan({ r }) {
  const { pack } = useLang();
  const pl = pack.roomsPage.planLabels;
  const suite = r.i >= 4,
    flip = r.i % 2 === 1,
    court = r.i !== 1 && r.i !== 6;
  const x = flip ? 310 : 120,
    b = flip ? 120 : 310;
  return (
    <svg
      viewBox="0 0 430 320"
      className="plan"
      role="img"
      aria-label={r.name + " · " + pack.roomsPage.seeLayout}
    >
      <g stroke="currentColor" fill="none">
        {r.i === 7 && (
          <rect x="39" y="256" width="95" height="35" rx="5" fill="rgba(53, 118, 137, 0.25)" />
        )}
        {[0, 3, 4, 5].includes(r.i) &&
          [65, 365].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="273" r="14" />
              <circle cx={cx + 20} cy="283" r="6" />
              <circle cx={cx - 20} cy="264" r="6" />
            </g>
          ))}
        <g strokeWidth="4">
          <path d="M180 23H22V244H408V23H225M215 23V112M215 141V165" />
          <path d={"M" + (flip ? 22 : 215) + " 141h71m35 0h85"} />
          {suite && <path d="M215 199v45" />}
        </g>
        <path d="M180 23v45q45 0 45-45" />
        <rect x={x - 56} y="46" width="112" height="93" />
        <path d={"M" + (x - 56) + " 72h112"} />
        {[-47, 5].map((m) => (
          <rect key={m} x={x + m} y="50" width="42" height="17" rx="4" />
        ))}
        <rect
          x={b - 68}
          y="34"
          width="135"
          height="40"
          rx={r.i % 3 === 0 ? 0 : 19}
        />
        <circle cx={b + 50} cy="53" r="4" />
        {r.i === 6 ? (
          [-68, 25].map((m) => (
            <rect key={m} x={b + m} y="152" width="43" height="55" />
          ))
        ) : (
          <>
            <rect x={b - 67} y="152" width="65" height="29" rx="4" />
            <circle cx={b + 38} cy="183" r="22" />
          </>
        )}
        <path d={"M" + (x - 50) + " 220h100v15h-100z"} />
        {court && (
          <path
            strokeDasharray="4 3"
            d={
              "M" +
              (r.i === 2 ? 121 : 22) +
              " 244v56H" +
              (r.i === 2 ? 309 : 408) +
              "V244"
            }
          />
        )}
      </g>
      <g fontSize="14" fill="currentColor" textAnchor="middle">
        <text x={x} y="181">
          {pl.sleeping}
        </text>
        <text x={b} y="112">
          {pl.bathing}
        </text>
        <text x={b} y="229">
          {r.i === 6
            ? pl.secondBed
            : suite
              ? pl.parlour
              : r.i === 3
                ? pl.daybed
                : pl.sittingNook}
        </text>
        {court && (
          <text x="215" y="278">
            {r.feature}
          </text>
        )}
      </g>
    </svg>
  );
}

export function Room({ r }) {
  const { rooms, pack } = useLang();
  const rp = pack.roomsPage;
  const [i, set] = useState(0),
    [view, show] = useState(""),
    [arrival, a] = useState(""),
    [end, b] = useState("");
  const q = new URLSearchParams({
    room: r.slug,
    in: arrival,
    out: end,
    adults: 2,
  });
  const s = stay(q);
  const related = [1, 2, 3].map((n) => rooms[(r.i + n) % 8]);

  return (
    <div className="ed-page">
      {/* Spread 2: Numbered Reference Feature */}
      <section className="ed-band ed-room-stage">
        <div className="ed-s2-head">
          <div className="ed-folio-sm">
            <Link to="/rooms">{rp.railSub}</Link>
            <br />
            {r.i < 3 ? pack.ui.roomsFilter : pack.ui.suitesFilter}
          </div>
          <div className="ed-s2-title">
            <h1 className="ed-display">
              {r.name}
            </h1>
          </div>
          <div className="ed-num">{num(r.i + 1)}</div>
        </div>

        <div className="ed-meta">
          <span>
            {rp.floorArea}<strong>{r.size} m²</strong>
          </span>
          <span>
            {rp.occupancy}<strong>{pack.ui.upTo} {r.max} {pack.ui.guests}</strong>
          </span>
          <span>
            {rp.orientation}<strong>{r.view}</strong>
          </span>
          <span>
            {rp.nightlyRate}<strong>{pack.ui.from} {euro(r.rate)}</strong>
          </span>
        </div>

        <div className="ed-s2-stage">
          <div className="ed-s2-inset">
            <button
              aria-label={r.captions[1]}
              onClick={() => {
                set(1);
                show("photos");
              }}
            >
              <Photo id={r.photos[1]} alt={r.captions[1]} />
            </button>
          </div>

          <div className="ed-s2-copy ed-copy">
            <p>{r.line}</p>
            <p>{r.copy}</p>
            <p>
              {r.beds} · {r.feature}
            </p>
            <div className="ed-actions">
              <Action to="#availability">{rp.checkDates}</Action>
              <Action onClick={() => show("plan")}>{rp.seeLayout}</Action>
              <Save id={r.slug} />
            </div>
          </div>

          <div className="ed-s2-hero">
            <section className="roomshow">
              <button
                className="openpic"
                aria-label={pack.ui.openGallery}
                onClick={() => show("photos")}
              >
                <Photo key={i} id={r.photos[i]} alt={r.captions[i]} eager />
              </button>
              <div className="row">
                <button onClick={() => show("photos")} className="label">
                  {pack.ui.openGallery}
                </button>
                <Controls i={i} count={3} change={set} />
              </div>
            </section>
          </div>
        </div>
      </section>

      {/* Spread 3: Two-Tier Alternating Details */}
      <section className="ed-band">
        <div className="ed-s3-head">
          <div className="ed-folio-sm">{rp.inside} {r.name}</div>
          <h2 className="ed-h2">{rp.archTitle}</h2>
          <div className="ed-folio-sm">{r.level}</div>
        </div>

        <div className="ed-s3-top">
          <div className="ed-s3-wide">
            <button
              style={{ width: "100%", display: "block" }}
              onClick={() => {
                set(2);
                show("photos");
              }}
            >
              <Photo id={r.photos[2]} alt={r.captions[2]} />
            </button>
          </div>

          <div className="ed-s3-col1">
            <ul className="ed-room-list">
              {[
                r.feature,
                r.captions[1],
                r.beds,
                rp.amenities[0],
              ].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>

          <div className="ed-s3-col2">
            <ul className="ed-room-list">
              {rp.amenities.slice(1).map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Availability Band */}
      <section id="availability" className="ed-band">
        <div className="ed-avail">
          <div>
            <span className="ed-avail-rate">{pack.ui.from} {euro(r.rate)} {pack.ui.aNight}</span>
            <h2 className="ed-h2">{rp.sleepIn} {r.name}</h2>
            <p role="status" style={{ marginTop: 18 }}>
              {s.ready
                ? s.room.available
                  ? rp.openMsg + " · " +
                    euro(s.total) +
                    " " + rp.forWord + " " +
                    s.length + " " +
                    (s.length === 1 ? pack.ui.night : pack.ui.nights)
                  : rp.bookedMsg
                : rp.pickDatesMsg}
            </p>
          </div>
          <div className="ed-avail-controls">
            <div>
              <label>
                {rp.arriving}
                <input
                  type="date"
                  min={today()}
                  max={plus(today(), 729)}
                  value={arrival}
                  onChange={(e) => {
                    a(e.target.value);
                    b("");
                  }}
                />
              </label>
              <label>
                {rp.departing}
                <input
                  type="date"
                  disabled={!s.start}
                  min={s.start ? plus(s.start, 1) : today()}
                  max={
                    s.start
                      ? [plus(s.start, 30), plus(today(), 730)].sort()[0]
                      : undefined
                  }
                  value={end}
                  onChange={(e) => b(e.target.value)}
                />
              </label>
            </div>
            <div className="ed-actions">
              <Action
                solid
                to={"/reservations?" + q + (s.ready ? "&step=1" : "")}
              >
                {s.ready
                  ? s.room.available
                    ? rp.continueRes
                    : rp.browseOther
                  : rp.goToRes}
              </Action>
            </div>
          </div>
        </div>
      </section>

      {/* Spread 4 Mini Directory: More Rooms */}
      <section className="ed-band">
        <div className="ed-dir">
          <div className="ed-dir-rail" style={{ position: "static" }}>
            <div className="ed-folio">{pack.ui.moreRooms}</div>
            <div className="ed-actions">
              <Action to="/rooms">{pack.ui.allEightRooms}</Action>
            </div>
          </div>
          <div className="ed-dir-list">
            {related.map((other) => (
              <Link key={other.slug} to={other.url} className="ed-dir-row">
                <div>
                  <span className="ed-dir-name">{other.name}</span>
                  <span className="ed-dir-sub">
                    {other.size} m² · {pack.ui.upTo} {other.max} · {other.view} · {pack.ui.from}{" "}
                    {euro(other.rate)} {pack.ui.aNight}
                  </span>
                </div>
                <span className="ed-dir-index">{num(other.i + 1)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {view === "photos" && (
        <Viewer
          photos={r.photos}
          captions={r.captions}
          index={i}
          close={() => show("")}
        />
      )}
      {view === "plan" && (
        <Modal label={rp.seeLayout} close={() => show("")} className="floor">
          <h3>{r.name}</h3>
          <ExplorePlan r={r} />
          <small>
            {r.size} m² · {r.level} · {rp.sketchNote}
          </small>
        </Modal>
      )}
    </div>
  );
}

function ExplorePlan({ r }) {
  const [area, select] = useState(0);
  const flip = r.i % 2 === 1;
  const points = [
    [flip ? 72 : 28, 28],
    [flip ? 28 : 72, 20],
    ...([1, 6].includes(r.i) ? [[flip ? 28 : 72, 54]] : [[50, 85]]),
  ];
  return (
    <div className="planTour">
      <div className="planDrawing">
        <Plan r={r} />
        {r.captions.map((caption, n) => (
          <button
            key={caption}
            aria-label={caption}
            aria-pressed={area === n}
            onClick={() => select(n)}
            style={{ left: points[n][0] + "%", top: points[n][1] + "%" }}
          >
            {n + 1}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <Photo key={area} id={r.photos[area]} eager />
        <em>{r.captions[area]}</em>
      </div>
    </div>
  );
}
