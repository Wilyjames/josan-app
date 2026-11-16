// ============================================================
//  07.11.2026 · MINEURS PAIE — « Non joués : PDF Büro, Verlauf-PDF » (AUDIT-lohn FIN). Ce banc les JOUE, relus par
//  pdfjs-dist comme un écran se relit, sur les cas de ce lot : le Büro avec un Krank en Wartezeit (EFZG), la série
//  Verlauf avec un mois à deux Grundlohn (m11) et un jour à deux Einsätze (m6). Chaque document dit l'euro de la paie.
//  MONDE INVENTÉ (MA-1, « Audit Probemann »).
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import { lohnMineureAlleSetzen } from "../../../../lib/lohnMineurs.js";
lohnMineureAlleSetzen(true);   // D1 (13.11) : ces bancs jugent le lot ALLUMÉ (toutes les clés lohn:… sur « an ») ; AUS : mineurs/d1-aus-identique
import { normSd } from "../../../../lib/lohn.js";
import { nachweisMonat, kategorienAusDaten } from "../../nachweis.js";
import { bueroNachweisPdfZellen, bueroNachweisPdfHerunterladen } from "../../bueroNachweisPdf.js";
import { bueroLohnMonat, bueroKategorienJeMa, bueroAbwesenheitDazu } from "../../buero.js";
import { nachweisVerlaufPdfErzeugen } from "../../nachweisPdf.js";
import { berechneLohnMonat } from "../../logic.js";
import { konditionenAnwenden } from "../../konditionen.js";
import { sdMit, schicht, NAME, MA as MA_A } from "../audit/_audit-welt.js";

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const lies = async (bytes) => { const dok = await pdfjs.getDocument({ data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true }).promise;
  const seiten = []; for (let i = 1; i <= dok.numPages; i++) seiten.push(` ${(await (await dok.getPage(i)).getTextContent()).items.map((x) => String(x.str || "").trim()).filter(Boolean).join(" ").replace(/\s+/g, " ")} `);
  return seiten; };
const de = (x) => Number(x).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
afterAll(() => { konditionenAnwenden(null); });

describe("PDF Büro · Krank en Wartezeit : documenté, non payé — le PDF dit la paie", async () => {
  const MA = { id: "b1", name: "MA-1", vertrag: "vollzeit_168", einsatzbereich: "buero", einsatzbereichAb: "2026-12-01", eintritt: "2026-12-01" };
  const SD = normSd({ mitarbeiter: [MA], loehne: { b1: { std: 18 } } }); const M = "2026-12";
  const buero = []; for (let d = 1; d <= 31; d++) { const wd = new Date(2026, 11, d).getDay(); if (wd === 0 || wd === 6 || d === 25 || d === 8 || d === 9) continue;
    buero.push({ id: "b" + d, maId: "b1", datum: `${M}-${String(d).padStart(2, "0")}`, von: "08:00", bis: "16:30", stunden: 8, geprueft: true }); }
  const antraege = [{ id: "k1", name: "MA-1", typ: "krank", von: "2026-12-08", bis: "2026-12-09", status: "genehmigt" }];
  const KATS = kategorienAusDaten({ monat: M, ma: SD.mitarbeiter[0], antraege, buero, feiertage: SD.zuschlaege.feiertage, einsaetze: [], sd: SD });
  const N = nachweisMonat({ monat: M, name: "MA-1", sd: SD, einsaetze: [], kategorien: KATS, sollStunden: 168, ohneEigenenSoll: false });
  const konf = { b1: { modus: "stunden", stundenTag: 8 } };
  const L = bueroAbwesenheitDazu(bueroLohnMonat(buero, SD, M, konf), SD, M, bueroKategorienJeMa({ sd: SD, monat: M, antraege, eintraege: buero, konfig: konf })).b1;
  const [TEXT] = await lies(await bueroNachweisPdfHerunterladen([N], "Nachweis Büro", { bytes: true }));
  it("les deux jours de Krank s'impriment « Krank » ; Gesamt 184 h documentées (160 Büro + 16 Krank + 8 Feiertag)", () => {
    const z = bueroNachweisPdfZellen(N).zellen;
    expect([z.M18, z.M19]).toEqual(["Krank", "Krank"]);
    expect(z.H72).toBe("184,00");
    expect(TEXT).toContain(" Krank ");
  });
  it("l'euro : Nachweis 168 h payées = 3024 € = paie Büro (Wartezeit : 16 h non payées)", () => {
    expect(N.lohnkosten.grundlohn).toMatchObject({ stunden: 168, summe: 3024 });
    expect(L.betrag).toBe(3024);
    expect(L.abwesenheit.wartezeit).toEqual({ tage: ["2026-12-08", "2026-12-09"], stunden: 16 });
  });
});

describe("Verlauf-PDF · octobre à deux Grundlohn + un jour à deux Einsätze, novembre simple", async () => {
  konditionenAnwenden([{ id: "g-v", mitarbeiterId: MA_A, art: "grundlohn", wert: 22, gueltigAb: "2026-10-15" }]);
  const sd = sdMit();
  const es = [schicht(new Date(2026, 9, 6), "06:00", "12:00"), schicht(new Date(2026, 9, 6), "13:00", "19:00"), schicht(new Date(2026, 9, 15), "08:00", "16:30"), schicht(new Date(2026, 10, 3), "08:00", "16:30")];
  const ns = ["2026-10", "2026-11"].map((m) => nachweisMonat({ monat: m, name: NAME, sd, einsaetze: es }));
  const lm = (m) => berechneLohnMonat({ einsaetze: es, sd, konfig: { nurBestaetigt: false }, monat: m }).rows[0];
  const SEITEN = await lies(await nachweisVerlaufPdfErzeugen(ns, { bytes: true }));
  it("une page par mois ; chaque page porte le Gesamt de sa paie", () => {
    expect(SEITEN).toHaveLength(2);
    ["2026-10", "2026-11"].forEach((m, i) => { const L = lm(m); expect(ns[i].lohnkosten.gesamt).toBe(Math.round((L.brutto + (L.vma || 0)) * 100) / 100); expect(SEITEN[i]).toContain(` ${de(ns[i].lohnkosten.gesamt)} `); });
  });
  it("octobre : deux lignes Grundlohn (20,00 et 22,00) et l'ÜZ du 06.10 = 4 h", () => {
    const v = ns[0].lohnkosten.grundlohn.versionen;
    expect(v.map((x) => x.satz)).toEqual([20, 22]);
    for (const x of v) expect(SEITEN[0]).toContain(` ${de(x.summe)} `);
    expect(ns[0].lohnkosten.zuschlaege.uez.stunden).toBe(4);
    const zahl = (s) => (s.match(/ Grundlohn /g) || []).length;   // l'en-tête porte déjà « Grundlohn » (les heures)
    expect(zahl(SEITEN[0])).toBe(zahl(SEITEN[1]) + 1);
  });
  it("novembre : un seul taux, pas de versions, la ligne Grundlohn d'avant", () => {
    expect(ns[1].lohnkosten.grundlohn.versionen).toBeUndefined();
    expect(SEITEN[1]).toContain(` ${de(ns[1].lohnkosten.grundlohn.summe)} `);
  });
});
