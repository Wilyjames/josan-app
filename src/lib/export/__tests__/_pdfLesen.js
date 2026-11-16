// Outil des bancs de la revue 11.11 (A.l-pdf) : rend une VRAIE pièce et la relit
// avec pdfjs — les bancs jugent des positions et du texte, jamais de la source.
import { pdfBytes } from "../pdf.js";

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

/** → [{ W, H, items:[{ s, x, y, w, h }] }] par page (coordonnées PDF : y monte). */
export async function seiten(dok) {
  const bytes = await pdfBytes(dok);
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), disableFontFace: true, verbosity: 0 }).promise;
  const out = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const pg = await doc.getPage(p);
    const vp = pg.getViewport({ scale: 1 });
    const tc = await pg.getTextContent();
    out.push({ W: vp.width, H: vp.height, items: tc.items.filter((i) => i.str.trim())
      .map((i) => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width, h: i.height || Math.abs(i.transform[3]) })) });
  }
  return out;
}
