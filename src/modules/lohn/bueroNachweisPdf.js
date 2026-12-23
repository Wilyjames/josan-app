// ============================================================
//  05.11.2026 · LN-ABGLEICH — DER NACHWEIS BÜRO ALS PDF, AUF DER SEITE DER EXCEL-VORLAGE.
//
//  Inhaber (Wort für Wort) : « tu dois créer selon le document un pdf Nachweis Büro ». Dieselbe Seite wie
//  « Nachweis Büro (Excel) » (bueroNachweisExcel.js — die « Stundenzettel - Zusammenstellung » der Firma) :
//  Kopf Josan GmbH / Mitarbeiter / Monat / Jahr, Raster der Codes mit 999, Krank / Urlaub / Feiertag / UP
//  (Farben der Vorlage), AZK Aufbau / Abbau / Vormonat / NEU (grün), eine Zeile je Tag (Tag · Datum ·
//  Funktion : als von bis Pause · Arbeitstunden : Std. ÜZ NZ SZ FZ · Baustelle · VMA), Zeile « Gesamt ».
//  DIESELBEN DATEN : das Zellmodell `bueroNachweisModell` — kein zweiter Rechner ; die Formeln des Blatts
//  (=((F-E-G)*24), SUM) werden hier für den Druck ausgewertet. A4 hoch, eine Seite je Monat (Dokument).
//  jsPDF wird erst beim Klick geladen (wie nachweisPdf.js).
// ============================================================
import { bueroNachweisModell } from "./bueroNachweisExcel.js";
import { winAnsiSchuetzen } from "../../lib/export/winansi.js"; import { rund2, euro } from "../../lib/format.js";   // 11.11 · PR-lohn-f-01 : le demi-centime vers le haut (n°482)

const SPALTEN = "BCDEFGHIJKLMNO".split("");
const BREITE = { B: 5.14 };   // Excel-Breiten (Zeichen) der Vorlage ; die übrigen 10.71 (defaultColWidth der Mappe)
const HOEHE = (r) => (r === 3 ? 30 : 11.45);
const ERSTE = 11, LETZTE = 71, GESAMT = 72;
const VERBINDUNGEN = ["B2:E2", "F2:J2", "M2:N2", "B3:C3", "D3:J3", "M3:N3", "L4:M4", "L5:M5", "L6:M6", "L7:M7", "B8:N8",
  "B9:B10", "C9:C10", "D9:G9", "H9:L9", "M9:N10", "O9:O10", `E${GESAMT}:G${GESAMT}`];
const KAT_FARBE = { 4: [255, 255, 0], 5: [0, 112, 192], 6: [255, 0, 0], 7: [255, 192, 0] };   // Krank / Urlaub / Feiertag / UP
const GRUEN = [0, 176, 80];
const de2 = (x) => rund2(x).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const hmm = (bruch) => { const min = Math.round((+bruch || 0) * 1440); return `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`; };
const zerlege = (adr) => { const m = /^([A-Z])(\d+)$/.exec(adr); return m ? { c: m[1], r: +m[2] } : null; };

/** Die gedruckten Zellen (rein) : `{ adr: text }` — die Werte des Modells, mit den Formeln ausgewertet und wie in der
 *  Vorlage formatiert (Zeit h:mm, Stunden 0,00, Tag 00). Für den Druck UND die Bank. */
export function bueroNachweisPdfZellen(n) {
  const mdl = bueroNachweisModell(n);
  const z = mdl.zellen, out = {};
  const zahl = (adr) => { const v = z[adr]; return typeof v === "number" ? v : 0; };
  const std = {};
  for (let r = ERSTE; r <= LETZTE; r++) {
    const e = z[`E${r}`], f = z[`F${r}`];
    std[r] = typeof e === "number" && typeof f === "number" ? Math.round((f - e - zahl(`G${r}`)) * 24 * 100) / 100 : 0;
  }
  for (const [adr, v] of Object.entries(z)) {
    const p = zerlege(adr); if (!p || v == null || v === "") continue;
    if (v && typeof v === "object") {   // Formel
      if (p.r === GESAMT) out[adr] = de2(p.c === "H" ? Object.values(std).reduce((s, x) => s + x, 0) : 0);
      else if (p.c === "H" && std[p.r]) out[adr] = de2(std[p.r]);
      continue;
    }
    if (p.c === "O" && typeof v === "number") out[adr] = euro(v);
    else if (p.r >= ERSTE && p.r <= LETZTE && "EFG".includes(p.c)) out[adr] = hmm(v);
    else if (p.r >= ERSTE && p.r <= LETZTE && p.c === "C") out[adr] = String(v).padStart(2, "0");
    else if (p.r >= 4 && p.r <= 7 && "CEGIKN".includes(p.c) && typeof v === "number") out[adr] = de2(v);
    else out[adr] = String(v);
  }
  return { blatt: mdl.blatt, zellen: out };
}

/** Eine Seite zeichnen (jsPDF, Einheit pt, A4 hoch). */
export function bueroNachweisSeite(doc, n) {
  const { zellen } = bueroNachweisPdfZellen(n);
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), RAND = 16;
  const einheiten = SPALTEN.reduce((s, c) => s + (BREITE[c] || 10.71), 0);
  const sx = (W - 2 * RAND) / einheiten;
  let hSumme = 0; for (let r = 2; r <= GESAMT; r++) hSumme += HOEHE(r);
  const sy = Math.min(1.25, (H - 2 * RAND) / hSumme);
  const xVon = {}; let x = RAND; for (const c of SPALTEN) { xVon[c] = x; x += (BREITE[c] || 10.71) * sx; } xVon.P = x;
  const yVon = {}; let y = RAND; for (let r = 2; r <= GESAMT + 1; r++) { yVon[r] = y; y += HOEHE(r) * sy; }
  const naechste = (c) => SPALTEN[SPALTEN.indexOf(c) + 1] || "P";
  const verbunden = new Map(), bedeckt = new Set();
  const alleVerb = [...VERBINDUNGEN, ...Array.from({ length: LETZTE - ERSTE + 1 }, (_, i) => `M${ERSTE + i}:N${ERSTE + i}`)];
  for (const v of alleVerb) {
    const [a, b] = v.split(":").map(zerlege);
    verbunden.set(`${a.c}${a.r}`, { x: xVon[a.c], y: yVon[a.r], w: xVon[naechste(b.c)] - xVon[a.c], h: yVon[b.r + 1] - yVon[a.r] });
    for (let r = a.r; r <= b.r; r++) for (let ci = SPALTEN.indexOf(a.c); ci <= SPALTEN.indexOf(b.c); ci++) if (!(r === a.r && SPALTEN[ci] === a.c)) bedeckt.add(`${SPALTEN[ci]}${r}`);
  }
  const rechteck = (adr) => { if (verbunden.has(adr)) return verbunden.get(adr); const p = zerlege(adr); return { x: xVon[p.c], y: yVon[p.r], w: xVon[naechste(p.c)] - xVon[p.c], h: yVon[p.r + 1] - yVon[p.r] }; };
  const gerahmt = (c, r) => (r >= 4 && r <= 7 && c <= "N") || (r >= 9 && r <= LETZTE) || (r === GESAMT && c >= "E" && c <= "L");
  const fett = (c, r) => r <= 10 || r === GESAMT;
  doc.setLineWidth(0.4); doc.setDrawColor(0, 0, 0);
  for (let r = 2; r <= GESAMT; r++) for (const c of SPALTEN) {
    const adr = `${c}${r}`; if (bedeckt.has(adr)) continue;
    const q = rechteck(adr);
    const farbe = r >= 4 && r <= 7 ? (c === "J" || c === "K" ? KAT_FARBE[r] : (c >= "L" && c <= "N" ? GRUEN : null)) : null;
    if (farbe) { doc.setFillColor(...farbe); doc.rect(q.x, q.y, q.w, q.h, "F"); }
    if (gerahmt(c, r)) doc.rect(q.x, q.y, q.w, q.h, "S");
    const text = zellen[adr]; if (text == null || text === "") continue;
    doc.setFont("helvetica", fett(c, r) ? "bold" : "normal"); doc.setFontSize(r === 2 || r === 3 ? 8 : 6.5); doc.setTextColor(0, 0, 0);
    const mitte = q.y + q.h / 2 + 2.2;
    const rechts = r >= 4 && r <= 7 && "CEGIKN".includes(c);
    const links = (r >= 2 && r <= 7 && !rechts && adr !== "F2") || (r >= ERSTE && r <= LETZTE && c === "M");
    if (rechts) doc.text(text, q.x + q.w - 2, mitte, { align: "right" });
    else if (links) doc.text(text, q.x + 2, mitte);
    else doc.text(text, q.x + q.w / 2, mitte, { align: "center" });
  }
  // der dicke Strich unter « Gesamt », wie die Vorlage
  doc.setLineWidth(1.2); doc.line(xVon.E, yVon[GESAMT + 1], xVon.M, yVon[GESAMT + 1]); doc.setLineWidth(0.4);
}

/** Das Dokument : eine Seite je Nachweis (Monat). `jsPDF` = der Konstruktor. */
export function bueroNachweisPdfDok(jsPDF, dokumente = []) {
  const liste = (dokumente || []).filter(Boolean);
  if (!liste.length) throw new Error("Kein Nachweis berechnet");
  const doc = winAnsiSchuetzen(new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" }));
  liste.forEach((n, i) => { if (i) doc.addPage(); bueroNachweisSeite(doc, n); });
  return doc;
}

/** Der Klick : jsPDF laden, die Seiten zeichnen, die Datei geben (oder die Bytes, `bytes: true`). */
export async function bueroNachweisPdfHerunterladen(dokumente, dateiname = "Nachweis Büro", { bytes = false } = {}) {
  const { jsPDF } = await import("jspdf");
  const doc = bueroNachweisPdfDok(jsPDF, dokumente);
  if (bytes) return new Uint8Array(doc.output("arraybuffer"));
  doc.save(`${dateiname}.pdf`);
  return `${dateiname}.pdf`;
}
