// ============================================================
//  LOHN-OUVERTS · PDF (07.11.2026) — les deux PDF « jamais joués » de l'audit
//  (AUDIT-lohn.md l.67/133, volet-reste2 « Non lu ou non joué ») :
//   ① le PDF Nachweis BÜRO (bueroNachweisPdf.js#bueroNachweisPdfDok ←
//     nachweisMonat, document Büro comme NachweisTab.jsx#nBuero) ;
//   ② le Verlauf-PDF (nachweisPdf.js#verlaufSeiten + zeichneSeite ←
//     nachweis.js#nachweisReihe, comme LohnBereich.jsx « PDF (Vorlage) »).
//  Rendus en node (jsPDF + autotable), relus par pdftotext -layout, puis
//  chaque chiffre comparé à la PAIE : Büro → bueroAbwesenheitDazu(
//  bueroLohnMonat(...)) ; chantier → logic.js#berechneLohnMonat.
//  Le PDF Büro n'imprime AUCUN euro (« ohne Zuschläge und ohne VMA » : heures
//  seulement) — on compare donc ses heures aux heures que la paie Büro paie.
//  DONNÉES INVENTÉES. TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { jsPDF } from "jspdf";
import { normSd, statusWirkung, netMinutes } from "../../../../lib/lohn.js";
import { berechneLohnMonat } from "../../logic.js";
import { nachweisMonat, kategorienAusDaten, nachweisAufteilung, ohneEigenenSollFuer, nachweisReihe } from "../../nachweis.js";
import { bueroLohnMonat, bueroAbwesenheitDazu, bueroKategorienJeMa, bueroNachweisStundenProTag } from "../../buero.js";
import { bueroNachweisPdfDok, bueroNachweisPdfZellen } from "../../bueroNachweisPdf.js";
import { verlaufSeiten, zeichneSeite, neuesDok } from "../../nachweisPdf.js";

const zahl = (t) => +String(t).replace(/\./g, "").replace(",", ".");
const de2 = (x) => x.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const R2 = (x) => Math.round(x * 100) / 100;
const pdfText = (doc, pfx) => {
  const f = join(mkdtempSync(join(tmpdir(), pfx)), "x.pdf");
  writeFileSync(f, new Uint8Array(doc.output("arraybuffer")));
  return execFileSync("pdftotext", ["-layout", f, "-"]).toString();
};

// ------------------------------------------------------------------
//  ① BÜRO — « P-Bea Bürofrau », Teilzeit 80 h, au Büro, 20 €/h, contrat
//  Büro 20 h/semaine (Soll/Tag 4 h), Eintritt 01.01.2026 (hors Wartezeit).
//  Octobre 2026 : 3 jours validés de 4 h (+ 1 jour NON validé), Urlaub
//  12–13.10, Krank 19.10 ; puis la même fiche en Fixgehalt 1 600 €.
// ------------------------------------------------------------------
const MONAT = "2026-10";
const BEA_STD = { id: "bea1", name: "P-Bea Bürofrau", vertrag: "teilzeit_80", einsatzbereich: "buero", eintritt: "2026-01-01" };
const BEA = BEA_STD;
const SD_B_ROH = { loehne: { bea1: { std: 20 } }, absenzRegeln: { teilzeit_80: { urlaub: true, krank: false } } };
const tag = (d, std, ok = true) => ({ id: `bea-${d}`, maId: BEA.id, datum: `2026-10-${String(d).padStart(2, "0")}`,
  stunden: std, von: "08:00", bis: std === 4 ? "12:00" : "16:30", geprueft: ok });
const EINTR = [tag(5, 4), tag(6, 4), tag(7, 4), tag(8, 4, false)];
const ANTR = [{ id: "u1", name: BEA.name, typ: "urlaub", von: "2026-10-12", bis: "2026-10-13", status: "genehmigt" },
  { id: "k1", name: BEA.name, typ: "krank", von: "2026-10-19", bis: "2026-10-19", status: "genehmigt" }];

function bueroFall(konfigMa, BEA = BEA_STD) {
  const SD_B = normSd({ ...SD_B_ROH, mitarbeiter: [BEA] });
  const konfig = { [BEA.id]: konfigMa };
  const paie = bueroAbwesenheitDazu(bueroLohnMonat(EINTR, SD_B, MONAT, konfig), SD_B, MONAT,
    bueroKategorienJeMa({ sd: SD_B, monat: MONAT, eintraege: EINTR, antraege: ANTR, konfig }))[BEA.id];
  // NachweisTab.jsx : kategorienAlle → nachweisAufteilung → nBuero
  const kats = kategorienAusDaten({ monat: MONAT, ma: BEA, antraege: ANTR, schulungen: [], buero: EINTR,
    feiertage: (SD_B.zuschlaege && SD_B.zuschlaege.feiertage) || [], einsaetze: [], sd: SD_B,
    stundenProTag: bueroNachweisStundenProTag(BEA, konfigMa) });
  const auf = nachweisAufteilung({ monat: MONAT, name: BEA.name, kategorien: kats, einsaetze: [] });
  const soll = +konfigMa.stundenMonat > 0 ? +konfigMa.stundenMonat : null;
  const n = nachweisMonat({ monat: MONAT, name: BEA.name, sd: SD_B, einsaetze: [], kategorien: auf.bueroKategorien,
    sollStunden: soll, ohneEigenenSoll: ohneEigenenSollFuer("buero", soll) });
  const zellen = bueroNachweisPdfZellen(n).zellen;
  const text = pdfText(bueroNachweisPdfDok(jsPDF, [n]), "lo-buero-");
  return { paie, n, zellen, text, nurBuero: auf.nurBuero };
}
const ZELLE_999 = (z) => Object.keys(z).find((a) => z[a] === "999" && /^[BDFH][4-7]$/.test(a));
const wertNeben = (z, adr) => z[String.fromCharCode(adr.charCodeAt(0) + 1) + adr.slice(1)];
const KAT_ZEILE = (z, lbl) => { const a = Object.keys(z).find((k) => /^J[4-7]$/.test(k) && z[k] === lbl); return a ? zahl(z["K" + a.slice(1)] || 0) : 0; };

describe("① PDF Büro · Stundenlohn Teilzeit avec Urlaub et Krank", () => {
  let F;
  beforeAll(() => { F = bueroFall({ modus: "stunde", stundenWoche: 20 }); });
  it("témoin paie : 12 h validées + 12 h d'absence (Soll/Tag 4 h) × 20 € = 480 €", () => {
    expect(F.nurBuero).toBe(true);
    expect(F.paie.stunden).toBe(12);
    expect(F.paie.abwesenheit.stunden).toBe(12);   // 2 j Urlaub + 1 j Krank (Krank forcé payé au Büro, L-B2)
    expect(F.paie.betrag).toBe(480);
  });
  it("Code 999 du PDF = heures VALIDÉES de la paie (le jour non validé n'y est pas)", () => {
    const a = ZELLE_999(F.zellen);
    expect(a, "case 999").toBeTruthy();
    expect(zahl(wertNeben(F.zellen, a))).toBe(F.paie.stunden);
    expect(F.text).toMatch(new RegExp("999\\s+" + de2(F.paie.stunden).replace(".", "\\.")));
  });
  it("Urlaub + Krank du PDF = heures d'absence payées par la paie, au Soll/Tag", () => {
    const u = KAT_ZEILE(F.zellen, "Urlaub"), k = KAT_ZEILE(F.zellen, "Krank");
    expect(u).toBe(8); expect(k).toBe(4);
    expect(R2(u + k)).toBe(F.paie.abwesenheit.stunden);
    expect(F.paie.abwesenheit.je.urlaub.stunden).toBe(u);
    expect(F.paie.abwesenheit.je.krank.stunden).toBe(k);
    for (const h of [u, k]) expect(F.text).toContain(de2(h));
  });
  it("(999 + absences du PDF) × Grundlohn = montant de la paie", () => {
    const a = ZELLE_999(F.zellen);
    const std = zahl(wertNeben(F.zellen, a)) + KAT_ZEILE(F.zellen, "Urlaub") + KAT_ZEILE(F.zellen, "Krank");
    expect(R2(std * 20)).toBe(F.paie.betrag);
  });
  it("le PDF n'imprime aucun euro (aucun montant de paie : 480,00 / 240,00 absents)", () => {
    expect(F.text).not.toMatch(/480,00|240,00|€/);
  });
});

describe("① PDF Büro · Fixgehalt 1 600 €", () => {
  let F;
  beforeAll(() => { F = bueroFall({ modus: "fix", fixgehalt: 1600, stundenWoche: 20, stundenMonat: 86 }); });
  it("témoin paie : le fixe, sans absence ajoutée (« das Fixgehalt deckt die Abwesenheit »)", () => {
    expect(F.paie.fix).toBe(true);
    expect(F.paie.betrag).toBe(1600);
    expect(F.paie.abwesenheit).toBeUndefined();
    expect(F.paie.stunden).toBe(12);
  });
  it("Code 999 du PDF = heures validées de la paie ; aucun euro imprimé", () => {
    const a = ZELLE_999(F.zellen);
    expect(zahl(wertNeben(F.zellen, a))).toBe(F.paie.stunden);
    expect(F.text).not.toMatch(/1\.600,00|€/);
  });
});

describe("① PDF Büro · Krank pendant la Wartezeit (EFZG §3 Abs. 3) — ÉCART D'HEURES DÉCRIT, non corrigé ici", () => {
  // Eintritt 01.10 → droit né le 29.10 ; Krank le 19.10 : la paie Büro ne le paie pas (buero.js#bueroKrankInWartezeit)
  // et le documente (`abwesenheit.wartezeit`). Le PDF Büro, lui, imprime « Krank 4,00 » sans le distinguer :
  // kategorienAusDaten (nachweis.js, hors volet) ignore la Wartezeit. Aucun euro n'est imprimé — le
  // document ne PROMET aucun paiement — mais ses heures d'absence (12) ne sont plus celles que la paie
  // paie (8). Banc TÉMOIN (vert) : il fige la mesure ; correctif décrit dans fix-notif-pdf.md.
  let F;
  beforeAll(() => { F = bueroFall({ modus: "stunde", stundenWoche: 20 }, { ...BEA_STD, eintritt: "2026-10-01" }); });
  it("paie : Urlaub payé, Krank en Wartezeit non payé et documenté", () => {
    expect(F.paie.abwesenheit.stunden).toBe(8);
    expect(F.paie.abwesenheit.je.krank).toBeUndefined();
    expect(F.paie.abwesenheit.wartezeit).toEqual({ tage: ["2026-10-19"], stunden: 4 });
    expect(F.paie.betrag).toBe(400);
  });
  it("PDF : Krank 4,00 h imprimé comme un jour d'absence ordinaire (mesuré)", () => {
    expect(KAT_ZEILE(F.zellen, "Krank")).toBe(4);
    expect(KAT_ZEILE(F.zellen, "Urlaub")).toBe(8);
    expect(F.text).not.toMatch(/Wartezeit/);
  });
});

// ------------------------------------------------------------------
//  ② VERLAUF-PDF — « P-Pia Probe » (chantier, Vollzeit 168 h, 18 €/h,
//  Zusatz 100 = 1,50 €, 250 = 2,00 €), deux mois : septembre (3 Schichten)
//  et octobre (6 Schichten, Feiertag, ÜZ, Nacht, Sonntag ; 2 j Urlaub, 1 j
//  Krank). Une page par mois ; chaque page contre berechneLohnMonat du mois.
// ------------------------------------------------------------------
const NAME = "P-Pia Probe", SATZ = 18;
const PIA = { id: "pp1", name: NAME, vertrag: "vollzeit_168", funktionen: ["100 SI", "250 BE"] };
const SD = normSd({ mitarbeiter: [PIA], loehne: { pp1: { std: SATZ } }, funktionsZusaetze: { "100": 1.5, "250": 2 } });
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
let i = 0;
const s = (m, d, von, bis, fn) => { const date = new Date(2026, m - 1, d); const mo = new Date(date); mo.setDate(mo.getDate() - ((date.getDay() + 6) % 7));
  return { id: "pp-" + (++i), name: NAME, funktion: fn, date, monday: iso(mo), tag: (date.getDay() + 6) % 7, von, bis, uhrzeit: `${von}-${bis}`,
    net: netMinutes(von, bis, date), status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "BS-Probe" }; };
const E = [s(9, 15, "07:00", "15:30", "100 SI"), s(9, 16, "07:00", "15:30", "250 BE"), s(9, 17, "07:00", "17:00", "100 SI"),
  s(10, 3, "08:00", "14:30", "100 SI"), s(10, 5, "07:00", "17:30", "100 SI"), s(10, 6, "22:00", "06:00", "250 BE"),
  s(10, 11, "08:00", "16:30", "100 SI"), s(10, 12, "06:00", "16:00", "250 BE"), s(10, 13, "07:00", "15:30", "100 SI")];
const ANTR_P = [{ id: "pu", name: NAME, typ: "urlaub", von: "2026-10-19", bis: "2026-10-20", status: "genehmigt" },
  { id: "pk", name: NAME, typ: "krank", von: "2026-10-22", bis: "2026-10-22", status: "genehmigt" }];
// LohnBereich.jsx « PDF (Vorlage) » : kategorienVon = kategorienAusDaten(… sans stundenProTag)
const kategorienVon = (m) => kategorienAusDaten({ monat: m, ma: PIA, antraege: ANTR_P, schulungen: [], buero: [],
  feiertage: (SD.zuschlaege && SD.zuschlaege.feiertage) || [], einsaetze: E, sd: SD });

describe("② Verlauf-PDF chantier · une page par mois == paie du mois", () => {
  let seiten, ns;
  const paie = (m) => berechneLohnMonat({ einsaetze: E, sd: SD, konfig: { nurBestaetigt: false }, monat: m,
    kategorienJeMa: new Map([[NAME, kategorienVon(m)]]) }).rows[0];
  beforeAll(async () => {
    ns = nachweisReihe({ name: NAME, sd: SD, einsaetze: E, kategorienVon, merk: {}, maId: PIA.id, monate: ["2026-09", "2026-10"], ist: {} });
    const daten = verlaufSeiten(ns);
    const { doc, autoTable } = await neuesDok();
    daten.forEach((d, k) => { if (k) doc.addPage(); zeichneSeite(doc, autoTable, d); });
    seiten = pdfText(doc, "lo-verlauf-").split("\f").filter((x) => x.trim());
  }, 60000);
  const panel = (zeilen, label) => {
    const esc = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), re = new RegExp(esc + "(?=\\s{2,}|$)");
    let best = null;
    for (const z of zeilen) { const m = z.slice(100).search(re); if (m < 0) continue;
      const r = z.slice(100 + m + label.length).match(/\(?-?[\d.]+(?:,\d+)?\)?/g) || []; if (!best || r.length > best.length) best = r; }
    return (best || []).filter((x) => !x.startsWith("(")).map(zahl);
  };
  it("deux pages, septembre puis octobre", () => {
    expect(ns.map((n) => n.kopf.monat)).toEqual(["2026-09", "2026-10"]);
    expect(seiten).toHaveLength(2);
  });
  for (const [k, m] of [[0, "2026-09"], [1, "2026-10"]]) {
    it(`${m} : Grundlohn, Zuschläge, Std.+Zulagen, VMA et Gesamt de la page = paie du mois`, () => {
      const A = paie(m), z = seiten[k].split("\n");
      const g = panel(z, "Grundlohn");
      expect(g[0], "heures Grundlohn").toBe(R2(A.netMin / 60 + (A.katStunden || 0)));
      expect(g[1]).toBe(SATZ);
      expect(g[2], "€ Grundlohn").toBe(R2((A.netMin / 60) * SATZ + (A.katBetrag || 0)));
      const Z = A.zuschlaege || {};
      for (const [lbl, key] of [["ÜZ - 25%", "Überstundenzuschlag"], ["NZ - 25%", "Nachtzuschlag"], ["SZ - 50%", "Sonntagszuschlag"], ["FZ - 100%", "Feiertagszuschlag"]]) {
        const p = panel(z, lbl), soll = Z[key] ? [Z[key].h, Z[key].eur] : [0, 0];
        expect(p.length ? p : [0, 0], `${m} ${lbl}`).toEqual(soll);
      }
      expect(seiten[k]).toMatch(new RegExp("Lohnkosten-Std\\. \\+\\s+" + de2(A.brutto).replace(".", "\\.")));
      expect(panel(z, "Lohnkosten-VMA")).toEqual([A.vma]);
      expect(panel(z, "Lohnkosten-Gesamt")).toEqual([R2(A.brutto + A.vma)]);
    });
  }
});
