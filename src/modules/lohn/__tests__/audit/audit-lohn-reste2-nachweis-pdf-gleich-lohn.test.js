// ============================================================
//  AUDIT PAIE (06.11.2026) · volet RESTE2 ③ — le PDF Nachweis (nachweisPdf.js
//  #zeichneSeite ← nachweisVorlage.js#nachweisVorlageDaten ← nachweisMonat)
//  contre le gabarit (docs/vorlagen/Vorlage_Nachweis_leer.pdf,
//  docs/VORLAGE-NACHWEIS.md) et contre la paie (logic.js#berechneLohnMonat),
//  même homme, même mois. Le PDF est rendu en node (jsPDF + autotable, sans
//  navigateur) puis relu par pdftotext -layout (poppler). DONNÉES INVENTÉES :
//  « P-Pia Probe », Vollzeit 168 h, 18 €/h, Zusatz 100 = 1,50 €, 250 = 2,00 €,
//  octobre 2026 : 6 Schichten (Feiertag 03.10, ÜZ, Nacht, Sonntag), 2 j Urlaub,
//  1 j Krank. TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { normSd, statusWirkung, netMinutes } from "../../../../lib/lohn.js";
import { berechneLohnMonat } from "../../logic.js";
import { nachweisMonat } from "../../nachweis.js";
import { nachweisVorlageDaten } from "../../nachweisVorlage.js";
import { neuesDok, zeichneSeite } from "../../nachweisPdf.js";

const NAME = "P-Pia Probe", MONAT = "2026-10", SATZ = 18;
const SD = normSd({ mitarbeiter: [{ id: "pp1", name: NAME, vertrag: "vollzeit_168", funktionen: ["100 SI", "250 BE"] }],
  loehne: { pp1: { std: SATZ } }, funktionsZusaetze: { "100": 1.5, "250": 2 } });
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
let i = 0;
const s = (d, von, bis, fn) => { const date = new Date(2026, 9, d); const mo = new Date(date); mo.setDate(mo.getDate() - ((date.getDay() + 6) % 7));
  return { id: "pp-" + (++i), name: NAME, funktion: fn, date, monday: iso(mo), tag: (date.getDay() + 6) % 7, von, bis, uhrzeit: `${von}-${bis}`,
    net: netMinutes(von, bis, date), status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "BS-Probe" }; };
const E = [s(3, "08:00", "14:30", "100 SI"), s(5, "07:00", "17:30", "100 SI"), s(6, "22:00", "06:00", "250 BE"),
  s(11, "08:00", "16:30", "100 SI"), s(12, "06:00", "16:00", "250 BE"), s(13, "07:00", "15:30", "100 SI")];
const KATS = [{ datum: "2026-10-19", kuerzel: "Urlaub", stunden: 8 }, { datum: "2026-10-20", kuerzel: "Urlaub", stunden: 8 },
  { datum: "2026-10-22", kuerzel: "Krank", stunden: 8 }];

const zahl = (t) => +String(t).replace(/\./g, "").replace(",", ".");
let A, n, text, zeilen;
/** Les nombres qui suivent `label` dans le panneau Lohnkosten (colonne droite, > 100 car.). */
const panel = (label) => {
  const esc = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), re = new RegExp(esc + "(?=\\s{2,}|$)");
  let best = null;   // la ligne du PANNEAU : la dernière occurrence exacte au-delà de la colonne 100 qui porte le plus de nombres
  for (const z of zeilen) { const m = z.slice(100).search(re); if (m < 0) continue;
    const r = z.slice(100 + m + label.length).match(/\(?-?[\d.]+(?:,\d+)?\)?/g) || []; if (!best || r.length > best.length) best = r; }
  return best;
};
const nums = (arr) => arr.filter((x) => !x.startsWith("(")).map(zahl);

beforeAll(async () => {
  A = berechneLohnMonat({ einsaetze: E, sd: SD, konfig: { nurBestaetigt: false }, monat: MONAT, kategorienJeMa: new Map([[NAME, KATS]]) }).rows[0];
  n = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: E, kategorien: KATS });
  const { doc, autoTable } = await neuesDok(); zeichneSeite(doc, autoTable, nachweisVorlageDaten(n));
  const f = join(mkdtempSync(join(tmpdir(), "audit-nw-")), "nw.pdf");
  writeFileSync(f, new Uint8Array(doc.output("arraybuffer")));
  text = execFileSync("pdftotext", ["-layout", f, "-"]).toString();
  zeilen = text.split("\n");
}, 60000);

describe("AUDIT reste2 ③ · PDF Nachweis == gabarit == paie", () => {
  it("témoin structure : chaque case du gabarit est imprimée", () => {
    const vorlage = execFileSync("pdftotext", ["-layout", "docs/vorlagen/Vorlage_Nachweis_leer.pdf", "-"]).toString();
    for (const l of ["Josan GmbH", "Stundenzettel", "Monat:", "Jahr:", "Mitarbeiter:", "Stand - Arbeitsvertrag", "AZK Aufbau (-)", "AZK Abbau (+)",
      "AZK Vormonat", "AZK NEU", "Grundlohn", "Zus. Lohnk.", "Ges. Lohn", "Tag", "Datum", "als", "von", "bis", "Pause", "Std.", "ÜZ", "NZ", "SZ", "FZ",
      "Baustelle", "VMA", "Funktion", "Total", "Menge", "Summe", "Unproduktiv", "Krank", "Urlaub", "Feiertag", "UP", "AZK Auf", "AZK Ab",
      "ÜZ - 25%", "NZ - 25%", "SZ - 50%", "FZ - 100%", "Lohnkosten-VMA", "Lohnkosten-Gesamt", "Gesamt",
      "100 - SI", "150 - SA", "175 - SA W", "225 - ARB W", "275 - MO LF", "300 - SAS", "325 - BÜP", "350 - HBÜP", "375 - HIB", "425 - WS HFE"]) {
      expect(vorlage, "gabarit : " + l).toContain(l);
      expect(text, "PDF : " + l).toContain(l);
    }
    for (const c of ["100", "150", "175", "200", "225", "250", "275", "300", "325", "350", "375", "400", "425"]) expect(text).toMatch(new RegExp("(^|\\s)" + c + "\\s+[\\d,]+\\s"));
  });
  it("témoin Grundlohn : 72 h × 18,00 = 1 296,00 = (Einsatz-Std. + Urlaub/Krank) × Grundlohn de la paie", () => {
    const g = nums(panel("Grundlohn"));
    expect(g).toEqual([72, 18, 1296]);
    const einsatzStd = A.netMin / 60;
    expect(g[0]).toBe(einsatzStd + A.katStunden);
    expect(g[2]).toBe(Math.round((einsatzStd * SATZ + A.katBetrag) * 100) / 100);
  });
  it("témoin Zusatz par code : 100 SI 31,5 h × 1,50 = 47,25 ; 250 16,5 h × 2,00 = 33,00 ; somme = Zusatz de la paie", () => {
    expect(nums(panel("100 - SI"))).toEqual([31.5, 1.5, 47.25]);
    expect(nums(panel("250 - BAE"))).toEqual([16.5, 2, 33]);
    expect(Math.round((47.25 + 33) * 100) / 100).toBe(Math.round((A.grund - (A.netMin / 60) * SATZ) * 100) / 100);
  });
  it("témoin Zuschläge : heures, % et € du PDF = Lohnarten de la paie", () => {
    const Z = A.zuschlaege;
    expect(nums(panel("ÜZ - 25%"))).toEqual([Z["Überstundenzuschlag"].h, Z["Überstundenzuschlag"].eur]);
    expect(nums(panel("NZ - 25%"))).toEqual([Z.Nachtzuschlag.h, Z.Nachtzuschlag.eur]);
    expect(nums(panel("SZ - 50%"))).toEqual([Z.Sonntagszuschlag.h, Z.Sonntagszuschlag.eur]);
    expect(nums(panel("FZ - 100%"))).toEqual([Z.Feiertagszuschlag.h, Z.Feiertagszuschlag.eur]);
  });
  it("témoin totaux : Std.+Zulagen = Brutto, VMA = VMA, Gesamt = Brutto + VMA ; damier = Gesamt journalier", () => {
    expect(text).toMatch(new RegExp("Lohnkosten-Std\\. \\+\\s+" + A.brutto.toLocaleString("de-DE", { minimumFractionDigits: 2 }).replace(".", "\\.")));
    expect(nums(panel("Lohnkosten-VMA"))).toEqual([A.vma]);
    expect(nums(panel("Lohnkosten-Gesamt"))).toEqual([Math.round((A.brutto + A.vma) * 100) / 100]);
    const ges = zeilen.find((z) => /^\s+Gesamt\s/.test(z)).trim().split(/\s+/).slice(1).map(zahl);
    expect(ges.slice(0, 6)).toEqual([4, 72, 2.5, 6.5, 8, 6]);   // Pause, Std., ÜZ, NZ, SZ, FZ
    expect(ges[6]).toBe(A.vma);
  });
  it("AZK Ab : 0 h au compteur → aucune évaluation en € sur la ligne (0 h × 18,00 € ≠ 1 728,00 €)", () => {
    expect(nums(panel("AZK Ab")).slice(0, 1)).toEqual([0]);
    expect(n.azk.abbau).toBe(0);
    const bew = (panel("AZK Ab") || []).filter((x) => x.startsWith("(")).map((x) => zahl(x.replace(/[()]/g, "")));
    expect(bew.every((x) => x === 0)).toBe(true);   // mesuré : « AZK Ab 0 · 18,00 · (1.728,00) » = 96 h de Unterdeckung × 18 €
  });
});
