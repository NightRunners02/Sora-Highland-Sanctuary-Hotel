import { VisitSummary } from "./Itinerary";
import React, { useEffect, useState } from "react";
import { useSearchParams, useLocation, Link } from "react-router-dom";
import { stay, plus, iso, today, date, nights } from "../utils/stay";
import { euro } from "../data/data";
import { Arrow, Action, Photo } from "../components/ui";
import { useLang } from "../context/LangContext";
import { useBookings } from "../context/BookingContext";
import { BookingVoucher } from "../components/BookingVoucher";
import {
  SALUTATIONS,
  PHONE_CODES,
  COUNTRIES,
  ID_TYPES,
  ARRIVAL_TIMES,
  STAY_PURPOSES,
  BED_PREFERENCES,
  PICKUP_OPTIONS,
  DIETARY_OPTIONS,
  BOOKING_FORM_COPY,
  OPTION_LABELS,
  optLabel,
} from "../data/bookingOptions";

function Calendar({ s, update }) {
  const { pack, locale } = useLang();
  const bp = pack.bookingPage;
  const [month, show] = useState(
    () => (s.start || today()).slice(0, 7) + "-01",
  );
  const shift = (n) => {
    const d = new Date(month);
    d.setUTCMonth(d.getUTCMonth() + n);
    return iso(d);
  };
  const last = plus(today(), 730),
    first = today(),
    offset = (new Date(month).getUTCDay() + 6) % 7;
  const { start, end } = s;
  const choose = (d) =>
    !start || end || d <= start
      ? update({ in: d, out: "", step: "" })
      : update({ out: d, step: "" });
  return (
    <div className="calendar">
      <div className="row">
        <button
          disabled={month <= first}
          aria-label={pack.ui.previousPhoto}
          onClick={() => show(shift(-1))}
        >
          <Arrow deg={180} />
        </button>
        <h3 aria-live="polite">
          {date(month, { month: "long", year: "numeric" }, locale)}
        </h3>
        <button
          disabled={shift(1) > last}
          aria-label={pack.ui.nextPhoto}
          onClick={() => show(shift(1))}
        >
          <Arrow />
        </button>
      </div>
      <div className="days">
        {pack.weekdays.map((v) => (
          <span key={v}>{v}</span>
        ))}
        {Array.from({ length: nights(month, shift(1)) }, (_, i) => {
          const d = plus(month, i);
          return (
            <button
              key={d}
              type="button"
              style={i === 0 ? { gridColumn: offset + 1 } : {}}
              disabled={
                d < first || d > last || (d === last && (!start || !!end))
              }
              aria-label={date(d, undefined, locale)}
              aria-pressed={d === start || d === end}
              className={d > start && d < end ? "between" : ""}
              onClick={() => choose(d)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <div className="row">
        <small aria-live="polite">
          {!start
            ? bp.pickArrival
            : !end
              ? bp.pickDeparture
              : s.length + " " + (s.length === 1 ? pack.ui.night : pack.ui.nights)}
        </small>
        <button className="text" onClick={() => update({ in: "", out: "" })}>
          {bp.resetDates}
        </button>
      </div>
    </div>
  );
}

function Counter({ label, value, min, limit, set }) {
  return (
    <div className="row counter">
      <span>{label}</span>
      <button
        type="button"
        aria-label={"− " + label}
        onClick={() => set(value - 1)}
        disabled={value <= min}
      >
        −
      </button>
      {value}
      <button
        type="button"
        aria-label={"+ " + label}
        disabled={value >= limit}
        onClick={() => set(value + 1)}
      >
        +
      </button>
    </div>
  );
}

const initialGuest = {
  title: "Mr.",
  fullName: "",
  email: "",
  phoneCode: "+62",
  phone: "",
  country: "Indonesia",
  idType: "Passport",
  idNumber: "",
  arrivalTime: "15:00",
  purpose: "Leisure / Retreat",
  bedPref: "King Bed",
  pickup: "No pickup needed",
  dietary: [],
  specialRequests: "",
  emergencyName: "",
  emergencyPhone: "",
  agree: false,
};

export function Booking() {
  const {
    lang,
    pack,
    locale,
    extras: lExtras,
    getRoom,
    getOffer,
    getExtra,
    routes,
  } = useLang();
  const { addBooking } = useBookings();
  const bp = pack.bookingPage;
  const fc = BOOKING_FORM_COPY[lang] || BOOKING_FORM_COPY.en;

  const [q, change] = useSearchParams(),
    s = stay(q);
  const {
    start,
    end,
    length,
    offer: rawOffer,
    guests,
    room: rawRoom,
    selected: rawSelected,
    total,
    options: rawOptions,
    adults,
    kids,
  } = s;
  const offer = rawOffer ? { ...rawOffer, ...(getOffer(rawOffer.id) || {}) } : null;
  const localizeRoom = (r) => (r ? { ...r, ...(getRoom(r.slug) || {}) } : null);
  const room = localizeRoom(rawRoom);
  const options = rawOptions.map(localizeRoom);
  const selected = rawSelected.map((x) => ({ ...x, ...(getExtra(x.id) || {}) }));
  const extras = lExtras;

  const [guest, setGuest] = useState(initialGuest);
  const [formErr, setFormErr] = useState("");
  const [savedBooking, setSavedBooking] = useState(null);

  const locationState = useLocation().state;
  const activeBooking = savedBooking || locationState?.booking || null;

  const requested = Number(q.get("step"));
  const maxStage = !s.ready ? 0 : !room?.available ? 1 : activeBooking ? 4 : 3;
  const stage =
    Number.isInteger(requested) && requested > 0
      ? Math.min(maxStage, requested)
      : 0;

  const update = (values, replace = true) => {
    const p = new URLSearchParams(q);
    for (const [k, v] of Object.entries(values)) {
      p.delete(k);
      if (Array.isArray(v)) v.forEach((id) => p.append(k, id));
      else if (v) p.set(k, v);
    }
    change(p, { replace });
  };

  function go(n, values = {}) {
    update({ ...values, step: n }, false);
  }

  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector(".booking h1")?.focus({ preventScroll: true });
  }, [stage]);

  function toggle(id) {
    update({
      add: selected.some((x) => x.id === id)
        ? q.getAll("add").filter((x) => x !== id)
        : [...q.getAll("add"), id],
    });
  }

  function toggleDietary(item) {
    setGuest((prev) => ({
      ...prev,
      dietary: prev.dietary.includes(item)
        ? prev.dietary.filter((d) => d !== item)
        : [...prev.dietary, item],
    }));
  }

  const field = (key) => (e) => {
    setFormErr("");
    setGuest((prev) => ({
      ...prev,
      [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    }));
  };

  function confirm(e) {
    e.preventDefault();
    if (!s.ready || !room?.available) return;

    if (!guest.fullName.trim()) {
      setFormErr(fc.errName);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guest.email.trim())) {
      setFormErr(fc.errEmail);
      return;
    }
    if (guest.phone.replace(/\D/g, "").length < 7) {
      setFormErr(fc.errPhone);
      return;
    }
    if (guest.idNumber.trim().length < 4) {
      setFormErr(fc.errId);
      return;
    }
    if (!guest.agree) {
      setFormErr(fc.errAgree);
      return;
    }

    const record = addBooking({
      checkIn: start,
      checkOut: end,
      nights: length,
      adults,
      kids,
      roomSlug: room.slug,
      roomName: room.name,
      roomSize: room.size,
      roomView: room.view,
      roomBase: room.base,
      discount: room.discount || 0,
      offerName: offer?.name || "",
      extras: selected.map((x) => ({
        id: x.id,
        title: x.title,
        price: s.price(x),
        complimentary: s.price(x) === 0,
      })),
      total,
      guest: {
        title: guest.title,
        fullName: guest.fullName.trim(),
        email: guest.email.trim(),
        phoneCode: guest.phoneCode,
        phone: guest.phone.trim(),
        country: guest.country,
        idType: guest.idType,
        idNumber: guest.idNumber.trim().toUpperCase(),
        arrivalTime: guest.arrivalTime,
        purpose: guest.purpose,
        bedPref: guest.bedPref,
        pickup: guest.pickup,
        dietary: guest.dietary,
        specialRequests: guest.specialRequests.trim(),
        emergencyName: guest.emergencyName.trim(),
        emergencyPhone: guest.emergencyPhone.trim(),
      },
    });

    setSavedBooking(record);
    const complete = new URLSearchParams(q);
    complete.set("step", "4");
    change(complete, {
      replace: true,
      state: { booking: record },
    });
  }

  function handleNewBooking() {
    setSavedBooking(null);
    setGuest(initialGuest);
    change(new URLSearchParams(), { replace: true, state: null });
  }

  const order = room ? [room, ...options.filter((r) => r.slug !== room.slug)] : options;
  const party =
    adults + " " + (adults > 1 ? pack.ui.adults : pack.ui.adult) +
    (kids ? " · " + kids + " " + (kids === 1 ? pack.ui.child : pack.ui.children) : "");
  const fmtDate = (d) => date(d, undefined, locale);

  return (
    <section className="booking" data-stage={stage}>
      <div className="ed-s2-head no-print">
        <div className="ed-folio-sm">
          {bp.folio1}
          <br />
          {bp.folio2}
        </div>
        <div className="ed-s2-title">
          <h1 className="ed-display" tabIndex={-1}>
            {stage === 4
              ? activeBooking?.guest?.fullName
                ? bp.titles[4] + ", " + activeBooking.guest.fullName.split(" ")[0]
                : bp.titles[4]
              : bp.titles[stage]}
          </h1>
        </div>
        <div className="ed-num">{String(stage + 1).padStart(2, "0")}</div>
      </div>

      <div className="ed-meta no-print">
        <span>
          {bp.stepLabel}<strong>{stage + 1} {bp.of} 5</strong>
        </span>
        <span>
          {bp.guestsLabel}<strong>{party}</strong>
        </span>
        <span>
          {bp.datesLabel}<strong>{start && end ? fmtDate(start) + " – " + fmtDate(end) : bp.selectDates}</strong>
        </span>
        <span>
          {bp.estimate}<strong>{total ? euro(total) : bp.preview}</strong>
        </span>
      </div>

      {stage < 4 && (
        <nav className="no-print">
          {bp.steps.map((title, i) => (
            <button
              className="label"
              key={i}
              aria-current={stage === i ? "step" : undefined}
              disabled={i >= stage}
              onClick={() => go(i)}
            >
              {i + 1}. {title}
            </button>
          ))}
        </nav>
      )}

      {stage === 4 ? (
        <BookingVoucher booking={activeBooking} onNewBooking={handleNewBooking} />
      ) : (
        <div className="bookgrid">
          <div>
            {stage === 0 && (
              <>
                {offer && (
                  <div className="offer">
                    <div className="row">
                      <h3>{offer.name}</h3>
                      <button
                        className="text"
                        onClick={() => update({ offer: "" })}
                      >
                        {bp.clear}
                      </button>
                    </div>
                    <p>{offer.copy}</p>
                  </div>
                )}
                <div className="datepair">
                  {[start, end].map((d, i) => (
                    <div key={i}>
                      <span className="label">{i ? bp.departing : bp.arriving}</span>
                      {d ? fmtDate(d) : bp.chooseDate}
                    </div>
                  ))}
                </div>
                <Calendar s={s} update={update} />
                {end && !s.ready && (
                  <p role="alert">
                    {!s.party
                      ? bp.updateGuests
                      : length > 30
                        ? bp.maxNights
                        : bp.minNightsErr.replace("{n}", String(s.min))}
                  </p>
                )}
                <div className="mobileParty">
                  <Party {...{ s, update }} />
                </div>
                <Action solid disabled={!s.ready} onClick={() => go(1)}>
                  {bp.seeOpenRooms}
                </Action>
              </>
            )}

            {stage === 1 && (
              <>
                {room && !room.available && (
                  <p role="status">
                    {room.name}{" "}
                    {guests > room.max
                      ? pack.ui.upTo + " " + room.max + " " + pack.ui.guests
                      : pack.roomsPage.bookedMsg}{" "}
                    {bp.adjustDates}.
                  </p>
                )}
                {!order.some((r) => r.available) ? (
                  <>
                    <h3>{bp.noOpenRooms}</h3>
                    <p>{bp.noOpenCopy}</p>
                    <Action onClick={() => go(0)}>{bp.adjustDates}</Action>{" "}
                    <Action to="/contact">{routes["/contact"]}</Action>
                  </>
                ) : (
                  order
                    .filter((r) => r.available)
                    .map((r) => (
                      <article className="result" key={r.slug}>
                        <Link to={r.url}>
                          <Photo id={r.photos[0]} alt={r.name} />
                        </Link>
                        <div>
                          <h3>
                            <Link to={r.url}>{r.name}</Link>
                          </h3>
                          <small>
                            {r.size} m² · {pack.ui.upTo} {r.max} · {r.view}
                          </small>
                          <p>
                            {euro(r.amount)} {bp.across} {length}{" "}
                            {length === 1 ? pack.ui.night : pack.ui.nights}
                          </p>
                          <Action onClick={() => go(2, { room: r.slug })}>
                            {bp.chooseRoom}
                          </Action>
                        </div>
                      </article>
                    ))
                )}
              </>
            )}

            {stage === 2 && (
              <>
                <div className="row">
                  <p>{bp.optionalAdd}</p>
                  <Action onClick={() => go(3)}>{bp.continue}</Action>
                </div>
                {extras.map((x) => {
                  const isSelected = selected.some((sel) => sel.id === x.id);
                  return (
                    <article className="result" key={x.id}>
                      <Photo id={x.pic} />
                      <div>
                        <h3>{x.title}</h3>
                        <small>
                          {x.time} ·{" "}
                          {s.price(x) ? euro(x.price) : bp.includedOffer}
                        </small>
                        <p className="ed-extra-copy">{x.copy}</p>
                        {s.price(x) > 0 && (
                          <button
                            className="text"
                            aria-pressed={isSelected}
                            onClick={() => toggle(x.id)}
                          >
                            {isSelected ? bp.remove : bp.include}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
                <Action solid onClick={() => go(3)}>
                  {bp.reviewSummary}
                </Action>
              </>
            )}

            {stage === 3 && (
              <form className="bf-form" onSubmit={confirm} noValidate>
                <div className="bf-section">
                  <div className="bf-sec-head">
                    <span className="bf-sec-num">01</span>
                    <h3>{fc.secIdentity}</h3>
                  </div>

                  <div className="bf-grid bf-grid-name">
                    <label>
                      {fc.salutation}
                      <select value={guest.title} onChange={field("title")}>
                        {SALUTATIONS.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {fc.fullName} *
                      <input
                        required
                        autoComplete="name"
                        maxLength="80"
                        placeholder={OPTION_LABELS[lang]?.namePlaceholder || "e.g. Raka Pratama Wijaya"}
                        value={guest.fullName}
                        onChange={field("fullName")}
                      />
                    </label>
                  </div>

                  <div className="bf-grid bf-grid-2">
                    <label>
                      {fc.email} *
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="name@email.com"
                        value={guest.email}
                        onChange={field("email")}
                      />
                    </label>
                    <label>
                      {fc.phone} *
                      <div className="bf-phone">
                        <select
                          aria-label={fc.country}
                          value={guest.phoneCode}
                          onChange={field("phoneCode")}
                        >
                          {PHONE_CODES.map((p) => (
                            <option key={p.code} value={p.code}>{p.label}</option>
                          ))}
                        </select>
                        <input
                          type="tel"
                          required
                          autoComplete="tel"
                          placeholder="812 3456 7890"
                          value={guest.phone}
                          onChange={field("phone")}
                        />
                      </div>
                    </label>
                  </div>

                  <div className="bf-grid bf-grid-3">
                    <label>
                      {fc.country}
                      <select value={guest.country} onChange={field("country")}>
                        {COUNTRIES.map((c) => (
                          <option key={c} value={c}>{optLabel(lang, "countries", c)}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {fc.idType}
                      <select value={guest.idType} onChange={field("idType")}>
                        {ID_TYPES.map((t) => (
                          <option key={t} value={t}>{optLabel(lang, "idTypes", t)}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {fc.idNumber} *
                      <input
                        required
                        maxLength="32"
                        placeholder="e.g. X7294018"
                        value={guest.idNumber}
                        onChange={field("idNumber")}
                      />
                    </label>
                  </div>
                </div>

                <div className="bf-section">
                  <div className="bf-sec-head">
                    <span className="bf-sec-num">02</span>
                    <h3>{fc.secStay}</h3>
                  </div>

                  <div className="bf-grid bf-grid-2">
                    <label>
                      {fc.arrivalTime}
                      <select value={guest.arrivalTime} onChange={field("arrivalTime")}>
                        {ARRIVAL_TIMES.map((t) => (
                          <option key={t} value={t}>{t} JST</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {fc.purpose}
                      <select value={guest.purpose} onChange={field("purpose")}>
                        {STAY_PURPOSES.map((p) => (
                          <option key={p} value={p}>{optLabel(lang, "purposes", p)}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {fc.bedPref}
                      <select value={guest.bedPref} onChange={field("bedPref")}>
                        {BED_PREFERENCES.map((b) => (
                          <option key={b} value={b}>{optLabel(lang, "beds", b)}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {fc.pickup}
                      <select value={guest.pickup} onChange={field("pickup")}>
                        {PICKUP_OPTIONS.map((p) => (
                          <option key={p} value={p}>{optLabel(lang, "pickups", p)}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="bf-dietary">
                    <span className="bf-field-label">{fc.dietary}</span>
                    <div className="bf-chips">
                      {DIETARY_OPTIONS.map((opt) => {
                        const on = guest.dietary.includes(opt);
                        return (
                          <button
                            key={opt}
                            type="button"
                            aria-pressed={on}
                            className={"bf-chip" + (on ? " is-on" : "")}
                            onClick={() => toggleDietary(opt)}
                          >
                            {on ? "✓ " : ""}{optLabel(lang, "dietary", opt)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label>
                    {fc.specialRequests}
                    <textarea
                      rows="3"
                      maxLength="400"
                      placeholder={fc.specialPlaceholder}
                      value={guest.specialRequests}
                      onChange={field("specialRequests")}
                    />
                  </label>
                </div>

                <div className="bf-section">
                  <div className="bf-sec-head">
                    <span className="bf-sec-num">03</span>
                    <h3>{fc.secEmergency}</h3>
                  </div>
                  <div className="bf-grid bf-grid-2">
                    <label>
                      {fc.emergencyName}
                      <input
                        placeholder={OPTION_LABELS[lang]?.optionalPlaceholder || "Optional"}
                        value={guest.emergencyName}
                        onChange={field("emergencyName")}
                      />
                    </label>
                    <label>
                      {fc.emergencyPhone}
                      <input
                        type="tel"
                        placeholder="+62 811 ..."
                        value={guest.emergencyPhone}
                        onChange={field("emergencyPhone")}
                      />
                    </label>
                  </div>
                </div>

                <label className="bf-agree">
                  <input
                    type="checkbox"
                    checked={guest.agree}
                    onChange={field("agree")}
                  />
                  <span>{fc.agreeLabel}</span>
                </label>

                {formErr && (
                  <div className="bf-error" role="alert">
                    {formErr}
                  </div>
                )}

                <p className="bf-demo-note">{bp.demoNote}</p>

                <Action solid type="submit">
                  {bp.completeBtn}
                </Action>
              </form>
            )}
          </div>

          <aside key={stage} className="no-print">
            <VisitSummary q={q} length={length} />
            {stage === 0 ? (
              <>
                <div className="desktopParty">
                  <Party {...{ s, update }} />
                </div>
                <Photo id={room?.photos[0] || "salon"} />
                {room && (
                  <>
                    <h3>{room.name}</h3>
                    <p>
                      {room.size} m² · {pack.ui.upTo} {room.max} {pack.ui.guests}
                      <br />
                      {pack.ui.from} {euro(room.rate)} {pack.ui.aNight}
                    </p>
                  </>
                )}
                <small>{bp.summaryNote}</small>
              </>
            ) : (
              <>
                <div className="row">
                  <h3>{bp.staySummary}</h3>
                  <button className="text" onClick={() => go(0)}>
                    {bp.changeDates}
                  </button>
                </div>
                <p>
                  {fmtDate(start)} – {fmtDate(end)}
                  <br />
                  {party} · {length} {length === 1 ? pack.ui.night : pack.ui.nights}
                </p>
                {offer && <p>{offer.name}</p>}
                {stage >= 2 && (
                  <>
                    <Photo id={room.photos[0]} />
                    <div className="row">
                      <span>{room.name}</span>
                      <span>{euro(room.base)}</span>
                    </div>
                    <div className="ed-open-block ed-open-compact">
                      <div className="ed-open-title">{bp.nightByNight}</div>
                      {room.fees.map((n, i) => (
                        <div className="row" key={i}>
                          {fmtDate(plus(start, i))} <span>{euro(n)}</span>
                        </div>
                      ))}
                    </div>
                    {room.discount > 0 && (
                      <div className="row">
                        {bp.offerReduction} <span>−{euro(room.discount)}</span>
                      </div>
                    )}
                    {selected.map((x) => (
                      <div className="row" key={x.id}>
                        {x.title}
                        <span>
                          {s.price(x) ? euro(x.price) : bp.complimentary}
                        </span>
                      </div>
                    ))}
                    <h3 className="row total" aria-live="polite">
                      {bp.estimate}{" "}
                      <span key={total} className="figure-in">
                        {euro(total)}
                      </span>
                    </h3>
                    <small>{bp.taxesIncluded}</small>
                  </>
                )}
                {stage === 1 &&
                  selected.map((x) => (
                    <p key={x.id}>
                      {x.title} · {s.price(x) ? euro(x.price) : bp.complimentary}
                    </p>
                  ))}
              </>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}

function Party({ s, update }) {
  const { pack } = useLang();
  const bp = pack.bookingPage;
  return (
    <div className="party">
      <h3>{bp.travellers}</h3>
      <Counter
        label={bp.adults}
        min={1}
        limit={5 - s.kids}
        value={s.adults}
        set={(adults) => update({ adults })}
      />
      <Counter
        label={bp.children}
        min={0}
        limit={5 - s.adults}
        value={s.kids}
        set={(kids) => update({ kids })}
      />
    </div>
  );
}
