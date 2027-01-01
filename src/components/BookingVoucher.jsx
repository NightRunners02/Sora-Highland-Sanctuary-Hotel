import React, { useState } from "react";
import { Link } from "react-router-dom";
import { euro } from "../data/data";
import { date } from "../utils/stay";
import { downloadBookingPDF } from "../utils/bookingPdf";
import { BOOKING_FORM_COPY, optLabel, statusLabel } from "../data/bookingOptions";
import { useLang } from "../context/LangContext";

export function BookingVoucher({ booking, onNewBooking }) {
  const { lang, locale, pack } = useLang();
  const c = BOOKING_FORM_COPY[lang] || BOOKING_FORM_COPY.en;
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(""); // "" | "ok" | "err"

  if (!booking) return null;
  const g = booking.guest || {};
  const fmt = (d) => (d ? date(d, undefined, locale) : "-");

  async function handleDownload() {
    setBusy(true);
    setStatus("");
    try {
      await downloadBookingPDF(booking);
      setStatus("ok");
    } catch (err) {
      console.error("Booking PDF failed:", err);
      setStatus("err");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bv-wrap" role="status">
      <div className="bv-actions no-print">
        <button
          type="button"
          className="action solid"
          disabled={busy}
          onClick={handleDownload}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3v12" />
            <path d="m7 11 5 5 5-5" />
            <path d="M4 19h16" />
          </svg>
          {busy ? c.downloading : c.downloadPdf}
        </button>

        <button
          type="button"
          className="action"
          onClick={() => window.print()}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 9V3h12v6" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="7" />
          </svg>
          {c.printVoucher}
        </button>

        <Link to="/admin" className="action">
          {c.viewInAdmin}
        </Link>

        {onNewBooking && (
          <button type="button" className="text" onClick={onNewBooking}>
            {c.newBooking}
          </button>
        )}
      </div>

      {status === "ok" && <div className="bv-banner bv-ok no-print">✓ {c.pdfSaved}</div>}
      {status === "err" && <div className="bv-banner bv-err no-print">{c.pdfError}</div>}
      <div className="bv-banner bv-info no-print">{c.savedToPortal}</div>

      <article className="bv-card printable-voucher">
        <div className="bv-head">
          <div>
            <div className="bv-brand">SORA</div>
            <div className="bv-sub">HIGHLAND SANCTUARY · HAKONE, JAPAN</div>
            <div className="bv-addr">
              Sengokuhara 1240, 250-0404 Hakone, Kanagawa · stays@sora-sanctuary.example
            </div>
          </div>
          <div className="bv-code-box">
            <span className="bv-code-k">{c.voucherTitle}</span>
            <strong className="bv-code-v">{booking.id}</strong>
            <span className="bv-status-pill">{statusLabel(lang, booking.status)}</span>
          </div>
        </div>

        <div className="bv-accent-bar" />

        <div className="bv-strip">
          <div>
            <span>{c.checkInLabel}</span>
            <strong>{fmt(booking.checkIn)}</strong>
            <small>{c.from15}</small>
          </div>
          <div>
            <span>{c.checkOutLabel}</span>
            <strong>{fmt(booking.checkOut)}</strong>
            <small>{c.until11}</small>
          </div>
          <div>
            <span>{c.durationLabel}</span>
            <strong>
              {booking.nights} {booking.nights === 1 ? pack.ui.night : pack.ui.nights}
            </strong>
            <small>
              {booking.adults} {booking.adults > 1 ? pack.ui.adults : pack.ui.adult}
              {booking.kids ? ` · ${booking.kids} ${booking.kids === 1 ? pack.ui.child : pack.ui.children}` : ""}
            </small>
          </div>
          <div>
            <span>{c.suiteLabel}</span>
            <strong>{booking.roomName}</strong>
            <small>{booking.roomSize} m² · {booking.roomView}</small>
          </div>
        </div>

        <div className="bv-section">
          <h4>{c.guestSection}</h4>
          <div className="bv-grid">
            <div>
              <span>{c.fullName}</span>
              <strong>{`${g.title || ""} ${g.fullName || "-"}`.trim()}</strong>
            </div>
            <div>
              <span>{c.email}</span>
              <strong>{g.email || "-"}</strong>
            </div>
            <div>
              <span>{c.phone}</span>
              <strong>{`${g.phoneCode || ""} ${g.phone || "-"}`.trim()}</strong>
            </div>
            <div>
              <span>{c.country}</span>
              <strong>{g.country ? optLabel(lang, "countries", g.country) : "-"}</strong>
            </div>
            <div>
              <span>{c.idType}</span>
              <strong>{`${optLabel(lang, "idTypes", g.idType || "Passport")}: ${g.idNumber || "-"}`}</strong>
            </div>
            <div>
              <span>{c.arrivalTime}</span>
              <strong>{g.arrivalTime || "15:00"} JST</strong>
            </div>
            <div>
              <span>{c.purpose}</span>
              <strong>{g.purpose ? optLabel(lang, "purposes", g.purpose) : "-"}</strong>
            </div>
            <div>
              <span>{c.bedPref}</span>
              <strong>{g.bedPref ? optLabel(lang, "beds", g.bedPref) : "-"}</strong>
            </div>
            <div>
              <span>{c.pickup}</span>
              <strong>{g.pickup ? optLabel(lang, "pickups", g.pickup) : "-"}</strong>
            </div>
            <div>
              <span>{c.secEmergency}</span>
              <strong>
                {g.emergencyName ? `${g.emergencyName} (${g.emergencyPhone || "-"})` : "-"}
              </strong>
            </div>
          </div>

          {(g.dietary?.length > 0 || g.specialRequests) && (
            <div className="bv-notes">
              {g.dietary?.length > 0 && (
                <p>
                  <strong>{c.dietary}:</strong>{" "}
                  {g.dietary.map((d) => optLabel(lang, "dietary", d)).join(", ")}
                </p>
              )}
              {g.specialRequests && (
                <p>
                  <strong>{c.specialRequests}:</strong> {g.specialRequests}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="bv-section">
          <h4>{c.chargesSection}</h4>
          <div className="bv-table">
            <div className="bv-row bv-row-head">
              <span>{c.suiteLabel}</span>
              <span>{c.durationLabel}</span>
              <span>USD</span>
            </div>
            <div className="bv-row">
              <span>{booking.roomName}</span>
              <span>{booking.nights}</span>
              <strong>{euro(booking.roomBase || booking.total)}</strong>
            </div>
            {booking.discount > 0 && (
              <div className="bv-row bv-discount">
                <span>{booking.offerName || "Offer reduction"}</span>
                <span>−</span>
                <strong>−{euro(booking.discount)}</strong>
              </div>
            )}
            {(booking.extras || []).map((x) => (
              <div className="bv-row" key={x.id}>
                <span>{x.title}</span>
                <span>{x.complimentary ? "★" : "1×"}</span>
                <strong>{x.complimentary || !x.price ? c.includedLabel : euro(x.price)}</strong>
              </div>
            ))}
            <div className="bv-row">
              <span>{c.breakfastIncluded}</span>
              <span>All</span>
              <span>{c.includedLabel}</span>
            </div>
            <div className="bv-row">
              <span>{c.taxIncluded}</span>
              <span>All</span>
              <span>{c.includedLabel}</span>
            </div>
          </div>

          <div className="bv-total">
            <span>{c.totalLabel}</span>
            <strong>{euro(booking.total)}</strong>
          </div>
        </div>

        <div className="bv-foot">
          <p>{c.voucherNote}</p>
          <div className="bv-foot-meta">
            <span>{c.issuedLabel}: {fmt(booking.createdAt)}</span>
            <span>SORA Highland Sanctuary · Hakone</span>
          </div>
        </div>
      </article>
    </div>
  );
}
