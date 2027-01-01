import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { src } from "../components/ui";

async function photograph(doc, id, w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w * 2;
  canvas.height = h * 2;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#faf7ef";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  try {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.src = src(id);

    await new Promise((resolve) => {
      if (image.complete && image.naturalWidth > 0) return resolve();
      image.onload = () => resolve();
      image.onerror = () => resolve();
      setTimeout(resolve, 2500);
    });

    if (image.naturalWidth > 0) {
      const pad = Math.round(Math.min(canvas.width, canvas.height) * 0.04);
      const iw = image.naturalWidth;
      const ih = image.naturalHeight;
      const ratio = Math.min(
        (canvas.width - pad * 2) / iw,
        (canvas.height - pad * 2) / ih,
      );
      ctx.drawImage(
        image,
        (canvas.width - iw * ratio) / 2,
        (canvas.height - ih * ratio) / 2,
        iw * ratio,
        ih * ratio,
      );
      const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
      return await doc.embedJpg(dataUrl);
    }
  } catch {
    // If canvas is tainted or toDataURL threw
  }

  // Safe fallback card so PDF generation always succeeds
  const safeCanvas = document.createElement("canvas");
  safeCanvas.width = w * 2;
  safeCanvas.height = h * 2;
  const sctx = safeCanvas.getContext("2d");
  sctx.fillStyle = "#f3eee5";
  sctx.fillRect(0, 0, safeCanvas.width, safeCanvas.height);
  sctx.strokeStyle = "#273d36";
  sctx.lineWidth = 1.5;
  sctx.strokeRect(6, 6, safeCanvas.width - 12, safeCanvas.height - 12);
  sctx.fillStyle = "#273d36";
  sctx.font = "bold 16px sans-serif";
  sctx.textAlign = "center";
  sctx.textBaseline = "middle";
  sctx.fillText("SORA SANCTUARY", safeCanvas.width / 2, safeCanvas.height / 2);
  const safeUrl = safeCanvas.toDataURL("image/jpeg", 0.92);
  return await doc.embedJpg(safeUrl);
}

export async function makePDF(list) {
  const effectiveList =
    list && list.length > 0
      ? list
      : [
          {
            group: "Stay",
            title: "Hinoki Room · Moss Garden",
            line: "Garden level · Low wooden king bed & private cedar soak tub",
            pic: "room0-0",
            day: 1,
          },
          {
            group: "Excursions",
            title: "Lake Ashi Wooden Skiff Cruise",
            line: "Two hours · Private cruise with misty Mt. Fuji reflections",
            pic: "trip-0",
            day: 1,
          },
          {
            group: "Onsen",
            title: "The Onsen Sanctuary & Stone Baths",
            line: "Daily mineral hot spring soak in volcanic basalt pools",
            pic: "spa-0",
            day: 2,
          },
          {
            group: "Table",
            title: "Kaiseki Supper Under Pine Lanterns",
            line: "Seven seasonal courses paired with Junmai Daiginjo sake",
            pic: "food-3",
            day: 2,
          },
          {
            group: "Highlands",
            title: "Hakone Shrine & Lake Ashi Torii",
            line: "Ancient cryptomeria trees and floating vermilion gate",
            pic: "journey-0",
            day: 3,
          },
        ];

  const doc = await PDFDocument.create();
  doc.setTitle("Your days in the highlands — SORA");
  doc.setAuthor("SORA · Hakone Mountains");
  const roman = await doc.embedFont(StandardFonts.TimesRoman),
    italic = await doc.embedFont(StandardFonts.TimesRomanItalic),
    sans = await doc.embedFont(StandardFonts.Helvetica);
  const ink = rgb(0.1, 0.23, 0.22),
    pale = rgb(0.98, 0.97, 0.93);
  const hero = await photograph(doc, "cover", 519, 152);

  for (let j = 0; j < effectiveList.length; j += 5) {
    const page = doc.addPage([595, 842]);
    const text = (str, x, y, size, font = sans) =>
      page.drawText(str, { x, y, size, font, color: ink });
    page.drawRectangle({ width: 595, height: 842, color: pale });
    text("S O R A    /    H A K O N E   M O U N T A I N S", 38, 798, 9);
    text(
      1 + j / 5 + "   /   " + Math.ceil(effectiveList.length / 5),
      524,
      798,
      10,
    );
    text("Your days in the highlands", 38, 739, 42, italic);
    page.drawImage(hero, { x: 38, y: 565, width: 519, height: 152 });

    for (const [i, item] of effectiveList.slice(j, j + 5).entries()) {
      const y = 479 - i * 91;
      const photo = await photograph(doc, item.pic || "salon", 96, 64);
      page.drawImage(photo, { x: 38, y, width: 96, height: 64 });
      text(
        item.group === "Stay"
          ? "CHOSEN SUITE"
          : "DAY " +
              (item.day || 1) +
              "     /     " +
              (item.group || "SANCTUARY").toUpperCase(),
        154,
        y + 53,
        9,
      );
      text(item.title || "Sanctuary Experience", 154, y + 27, 21, roman);
      text(item.line || "Hakone Highlands", 154, y + 7, 11);
    }

    page.drawLine({
      start: { x: 38, y: 85 },
      end: { x: 557, y: 85 },
      color: ink,
      thickness: 0.5,
    });
    text("Hakone Mountains, Japan", 38, 57, 17, italic);
    text("Personal notebook only · SORA Highland Sanctuary", 310, 58, 10);
  }

  const pdfBytes = await doc.save();
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "SORA-Highland-Sanctuary-Itinerary.pdf";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  return url;
}
