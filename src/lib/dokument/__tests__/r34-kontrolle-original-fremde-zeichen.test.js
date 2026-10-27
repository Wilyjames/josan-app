// ============================================================
//  R34 · BAUSTELLENKONTROLLE AUF DEM ORIGINAL — EIN ZEICHEN AUSSERHALB VON
//  WINANSI IN EINEM FREITEXT LIESS DIE GANZE AUSGABE ABSTÜRZEN.
//
//  `freitext` (original/kontrolle.js) maß die erste Zeile mit
//  `widthOfTextAtSize` auf dem ROHEN Text. Helvetica (WinAnsi) kennt weder
//  « ı » (Kılıç, wird « Kiliç ») noch « → » : pdf-lib wirft beim Messen, und die Kontrolle
//  kam gar nicht heraus (« WinAnsi cannot encode »). `zelle` selbst setzt den
//  Text zwar über `sicherText` um — die Messung davor tat es nicht.
//
//  Der Banc erzeugt die Kontrolle mit einer solchen Besonderheit und einer
//  Bemerkung und liest das PDF mit pdf.js zurück. Fixtures sind erfunden.
// ============================================================
import { describe, it, expect } from "vitest";
import { neuesDokument } from "../objekt.js";
import { dokumentPdfAusgabe } from "../pdf.js";
import { kontrolleGabarit, KONTROLLE_VORLAGE_ID } from "../../kontrolle.js";

await import("jspdf");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

async function pdfText(bytes) {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true,
  }).promise;
  const seiten = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const tc = await (await doc.getPage(i)).getTextContent();
    seiten.push(tc.items.map((x) => String(x.str || "")).join(" "));
  }
  return seiten.join("\n").replace(/\s+/g, " ");
}

describe("R34 · Kontrolle-Original mit Zeichen außerhalb von WinAnsi", () => {
  it("Besonderheiten und Bemerkung mit « ı » und « → » erscheinen auf dem PDF statt eines Absturzes", async () => {
    const f = (wert) => ({ wert, schicht: "plan" });
    const dok = neuesDokument({
      id: "dok-r34-k", vorlage: KONTROLLE_VORLAGE_ID, vorlageVersion: "2.0",
      felder: {
        baustelle: f("P-Köln Süd ’Nord´"),
        besonderheiten: f("Treffpunkt bei Herrn Kılıç → Tor 3"),
        bemerkung_8: f("Rückfrage an Frau Łukasik → erledigt"),
      },
      tabellen: { personal: [], massnahmen: [], kontakte: [] }, zuErgaenzen: [],
      jetzt: "2026-10-01T06:00:00.000Z",
    });
    const a = await dokumentPdfAusgabe(kontrolleGabarit(null), dok);
    const text = await pdfText(a.bytes);
    expect(text).toContain("P-Köln Süd ’Nord´");
    expect(text).toContain("Treffpunkt bei Herrn Kiliç");
    expect(text).toContain("Tor 3");
    expect(text).toContain("Rückfrage an Frau Lukasik");
    expect(text).toContain("erledigt");
  }, 60000);
});
