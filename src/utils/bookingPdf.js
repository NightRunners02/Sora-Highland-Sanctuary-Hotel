import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { euro } from "../data/data";

// Standard PDF Helvetica/Times only supports WinAnsi (Latin-1).
// Sanitize any non-WinAnsi characters (e.g., CJK/Japanese/Emoji) so PDF generation never throws.
function safe(str) {
  if (str === null || str === undefined) return "-";
  return String(str)
    .replace(/[–—]/g, "-")
    .replace(/[•·]/g, "|")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "")
    .replace(/\s+/g, " ")
    .trim() || "-";
}

function wrapText(text, font, size, maxWidth) {
  const words = safe(text).split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (font.widthOfTextAtSize(test, size) <= maxWidth) {
      line = test;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function fmtIsoDate(iso) {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      timeZone: "UTC",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return String(iso);
  }
}

export async function downloadBookingPDF(booking) {
  const doc = await PDFDocument.create();
  doc.setTitle(`Booking Voucher ${safe(booking.id)} - SORA Highland Sanctuary`);
  doc.setAuthor("SORA Highland Sanctuary, Hakone");

  const page = doc.addPage([595.28, 841.89]); // A4
  const { width, height } = page.getSize();

  const serif = await doc.embedFont(StandardFonts.TimesRoman);
  const serifItalic = await doc.embedFont(StandardFonts.TimesRomanItalic);
  const serifBold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const sans = await doc.embedFont(StandardFonts.Helvetica);
  const sansBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const paper = rgb(0.98, 0.969, 0.937);     // #faf7ef
  const cardBg = rgb(0.955, 0.941, 0.902);   // #f4f0e6
  const ink = rgb(0.153, 0.239, 0.212);      // #273d36
  const muted = rgb(0.39, 0.44, 0.41);
  const line = rgb(0.78, 0.76, 0.7);
  const accent = rgb(0.784, 0.216, 0.157);   // #c83728

  const drawText = (str, x, y, size = 10, font = sans, color = ink) => {
    page.drawText(safe(str), { x, y, size, font, color });
  };

  const margin = 40;
  const contentW = width - margin * 2;

  // Background
  page.drawRectangle({ x: 0, y: 0, width, height, color: paper });

  // Top Header Band
  page.drawRectangle({ x: 0, y: height - 108, width, height: 108, color: ink });
  page.drawRectangle({ x: 0, y: height - 112, width, height: 4, color: accent });

  drawText("SORA", margin, height - 56, 30, serifBold, paper);
  drawText("HIGHLAND SANCTUARY  |  HAKONE, JAPAN", margin, height - 74, 8.5, sans, rgb(0.84, 0.82, 0.76));
  drawText("Sengokuhara 1240, 250-0404 Hakone, Kanagawa  |  stays@sora-sanctuary.example", margin, height - 90, 7.5, sans, rgb(0.72, 0.71, 0.65));

  // Voucher badge on right
  const badgeW = 148;
  page.drawRectangle({
    x: width - margin - badgeW,
    y: height - 88,
    width: badgeW,
    height: 54,
    color: rgb(0.19, 0.3, 0.265),
    borderColor: rgb(0.45, 0.54, 0.48),
    borderWidth: 0.75,
  });
  drawText("RESERVATION VOUCHER", width - margin - badgeW + 12, height - 50, 7.5, sansBold, rgb(0.86, 0.82, 0.72));
  drawText(booking.id, width - margin - badgeW + 12, height - 67, 11.5, sansBold, paper);
  drawText("STATUS: " + String(booking.status || "Pending").toUpperCase(), width - margin - badgeW + 12, height - 81, 7.5, sansBold, rgb(0.95, 0.78, 0.45));

  let y = height - 138;

  // Title Row
  drawText("Official Stay Confirmation", margin, y, 21, serifItalic, ink);
  drawText(
    "Issued: " + fmtIsoDate(booking.createdAt || new Date().toISOString()),
    width - margin - 130,
    y + 4,
    8.5,
    sans,
    muted,
  );
  y -= 18;

  // Stay Summary Strip
  const stripH = 56;
  page.drawRectangle({
    x: margin,
    y: y - stripH,
    width: contentW,
    height: stripH,
    color: cardBg,
    borderColor: line,
    borderWidth: 0.75,
  });

  const colW = contentW / 4;
  const stripCols = [
    ["CHECK-IN", fmtIsoDate(booking.checkIn), "From 15:00 JST"],
    ["CHECK-OUT", fmtIsoDate(booking.checkOut), "Until 11:00 JST"],
    ["DURATION", `${booking.nights || 1} Night(s)`, `${booking.adults || 2} Adult(s)` + (booking.kids ? `, ${booking.kids} Child` : "")],
    ["SUITE", booking.roomName || "Suite", `${booking.roomSize || "-"} m2`],
  ];
  stripCols.forEach(([k, v, sub], idx) => {
    const cx = margin + idx * colW + 12;
    if (idx > 0) {
      page.drawLine({
        start: { x: margin + idx * colW, y: y - 10 },
        end: { x: margin + idx * colW, y: y - stripH + 10 },
        color: line,
        thickness: 0.6,
      });
    }
    drawText(k, cx, y - 17, 7, sansBold, muted);
    drawText(v, cx, y - 33, 10.5, sansBold, ink);
    drawText(sub, cx, y - 47, 7.5, sans, muted);
  });

  y -= stripH + 26;

  // Helper section header
  const sectionTitle = (label) => {
    drawText(label.toUpperCase(), margin, y, 8.5, sansBold, accent);
    page.drawLine({
      start: { x: margin, y: y - 6 },
      end: { x: width - margin, y: y - 6 },
      color: ink,
      thickness: 0.8,
    });
    y -= 22;
  };

  // Guest Profile Section (2 columns)
  sectionTitle("Guest Registration Details");
  const g = booking.guest || {};
  const leftFields = [
    ["Full Name", `${g.title || ""} ${g.fullName || "-"}`.trim()],
    ["Email Address", g.email || "-"],
    ["Phone / WhatsApp", `${g.phoneCode || ""} ${g.phone || "-"}`.trim()],
    ["Nationality / Country", g.country || "-"],
    ["Identity Document", `${g.idType || "Passport"}: ${g.idNumber || "-"}`],
  ];
  const rightFields = [
    ["Estimated Arrival", g.arrivalTime || "15:00"],
    ["Purpose of Stay", g.purpose || "Leisure / Retreat"],
    ["Bed Preference", g.bedPref || "King Bed"],
    ["Station Transfer", g.pickup || "No pickup needed"],
    ["Emergency Contact", g.emergencyName ? `${g.emergencyName} (${g.emergencyPhone || "-"})` : "-"],
  ];

  const col2X = margin + contentW / 2 + 12;
  leftFields.forEach(([label, val], idx) => {
    const ry = y - idx * 24;
    drawText(label, margin, ry, 7.5, sansBold, muted);
    drawText(val, margin, ry - 11, 9.5, sans, ink);
  });
  rightFields.forEach(([label, val], idx) => {
    const ry = y - idx * 24;
    drawText(label, col2X, ry, 7.5, sansBold, muted);
    drawText(val, col2X, ry - 11, 9.5, sans, ink);
  });

  y -= leftFields.length * 24 + 8;

  // Dietary & Special Requests Box
  const dietaryStr = Array.isArray(g.dietary) && g.dietary.length > 0 ? g.dietary.join(", ") : "None specified";
  const reqStr = g.specialRequests || "None specified";
  drawText("Dietary / Allergies:", margin, y, 8, sansBold, muted);
  drawText(dietaryStr, margin + 96, y, 8.8, sans, ink);
  y -= 16;

  drawText("Special Requests:", margin, y, 8, sansBold, muted);
  const reqLines = wrapText(reqStr, sans, 8.8, contentW - 96);
  reqLines.slice(0, 3).forEach((ln, idx) => {
    drawText(ln, margin + 96, y - idx * 12, 8.8, sans, ink);
  });
  y -= Math.max(1, reqLines.slice(0, 3).length) * 12 + 22;

  // Itemized Charges Table
  sectionTitle("Charges & Privileges Summary");

  const drawRow = (desc, qty, amount, opts = {}) => {
    const { bold = false, bg = null, color = ink } = opts;
    if (bg) {
      page.drawRectangle({ x: margin, y: y - 7, width: contentW, height: 22, color: bg });
    }
    const f = bold ? sansBold : sans;
    drawText(desc, margin + 8, y, 9.2, f, color);
    drawText(qty, width - margin - 175, y, 8.8, sans, muted);
    const amtStr = safe(amount);
    const amtW = f.widthOfTextAtSize(amtStr, 9.2);
    drawText(amtStr, width - margin - 8 - amtW, y, 9.2, f, color);
    y -= 22;
    page.drawLine({
      start: { x: margin, y: y + 14 },
      end: { x: width - margin, y: y + 14 },
      color: line,
      thickness: 0.4,
    });
  };

  drawRow("Description", "Detail", "Amount (USD)", { bold: true, bg: cardBg });
  drawRow(
    `${booking.roomName || "Suite"} (${booking.roomView || "Highland view"})`,
    `${booking.nights || 1} night(s)`,
    euro(booking.roomBase || booking.total || 0),
  );

  if (booking.discount > 0) {
    drawRow(
      `Offer Privilege: ${booking.offerName || "Seasonal Discount"}`,
      "Applied",
      "-" + euro(booking.discount),
      { color: rgb(0.18, 0.46, 0.25) },
    );
  }

  for (const ex of booking.extras || []) {
    drawRow(
      ex.title,
      ex.complimentary ? "Complimentary" : "Once per stay",
      ex.complimentary || !ex.price ? "Included" : euro(ex.price),
    );
  }

  drawRow("Tea Pavilion Breakfast & Onsen Sanctuary Access", "All guests", "Included");
  drawRow("Local Hospitality & Municipal Taxes", "Included", "Included");

  // Grand Total Band
  y -= 4;
  page.drawRectangle({ x: margin, y: y - 10, width: contentW, height: 32, color: ink });
  drawText("ESTIMATED TOTAL", margin + 12, y + 2, 10, sansBold, rgb(0.86, 0.83, 0.76));
  const totalStr = safe(euro(booking.total || 0));
  const totalW = serifBold.widthOfTextAtSize(totalStr, 15);
  drawText(totalStr, width - margin - 12 - totalW, y, 15, serifBold, paper);
  y -= 36;

  // Important Arrival Notes
  drawText("Important Stay Information", margin, y, 9.5, sansBold, ink);
  y -= 14;
  const policies = [
    "- Please present this voucher and a valid passport or government ID upon arrival at the hinoki reception hall.",
    "- Check-in begins at 15:00 JST and check-out is by 11:00 JST. Early luggage drop-off is warmly welcomed.",
    "- Complimentary changes or cancellations are accepted up to 7 days before your scheduled arrival date.",
    "- If arriving by rail at Hakone-Yumoto Station, our sanctuary concierge can arrange direct private transfer.",
  ];
  policies.forEach((ln) => {
    drawText(ln, margin, y, 8, sans, muted);
    y -= 13;
  });

  // Footer
  page.drawLine({
    start: { x: margin, y: 54 },
    end: { x: width - margin, y: 54 },
    color: line,
    thickness: 0.7,
  });
  drawText("SORA Highland Sanctuary  |  Hakone Mountains, Kanagawa, Japan", margin, 36, 8.5, serifItalic, ink);
  const footRight = "Preview Confirmation Voucher  |  Page 1 of 1";
  const fw = sans.widthOfTextAtSize(footRight, 7.5);
  drawText(footRight, width - margin - fw, 37, 7.5, sans, muted);

  const bytes = await doc.save();
  const blob = new Blob([bytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `SORA-Booking-${safe(booking.id)}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  return url;
}
