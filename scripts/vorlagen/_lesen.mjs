// Lecture mesurée d'une page de gabarit : chaque fragment avec sa position.
import fs from "node:fs";
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
export async function seiteLesen(chemin, nr = 1) {
  const data = new Uint8Array(fs.readFileSync(chemin));
  const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
  const page = await doc.getPage(nr);
  const vp = page.getViewport({ scale: 1 });
  const tc = await page.getTextContent();
  const items = tc.items
    .map((i) => ({
      text: (i.str || "").replace(/\s+/g, " ").trim(),
      x: Math.round(i.transform[4] * 10) / 10,
      y: Math.round(i.transform[5] * 10) / 10,
      h: Math.round((i.height || 0) * 10) / 10,
      w: Math.round((i.width || 0) * 10) / 10,
    }))
    .filter((i) => i.text);
  return { breite: Math.round(vp.width), hoehe: Math.round(vp.height), seiten: doc.numPages, items };
}
