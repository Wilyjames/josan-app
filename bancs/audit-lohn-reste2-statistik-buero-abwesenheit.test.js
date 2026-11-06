// ============================================================
//  AUDIT PAIE (06.11.2026) · volet RESTE2 ② — le coût Büro de la Statistik /
//  GF-Cockpit (statistik/firmenkosten.js#firmenSeaue, seaux « kategorien » +
//  « buero ») == ce que la paie Büro verse (BueroTab.jsx:360 =
//  bueroAbwesenheitDazu(bueroLohnMonat(…), bueroKategorienJeMa(…))) ?
//  firmenSeaue passe TOUT nom (Büro compris) par kategorienAusDaten SANS
//  stundenProTag (8 h) et par kategorienLohn avec la grille brute ; la paie Büro
//  prend le Soll/Tag (F1 b), force Krank payé (R355 Nachtrag, buero.js:1240) et
//  ne paie AUCUNE absence en plus du Fixgehalt (« das Fixgehalt deckt die
//  Abwesenheit »). Octobre 2026 clos. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { bueroLohnMonat, bueroKategorienJeMa, bueroAbwesenheitDazu } from "../../buero.js";
import { firmenSeaue } from "../../../statistik/firmenkosten.js";

const MONAT = "2026-10";
const bezahlt = ({ sd, eintraege = [], antraege = [], konfig = {} }) => {
  const je = bueroAbwesenheitDazu(bueroLohnMonat(eintraege, sd, MONAT, konfig), sd, MONAT,
    bueroKategorienJeMa({ sd, monat: MONAT, eintraege, antraege, konfig }));
  return Math.round(Object.values(je).reduce((s, v) => s + (+v.betrag || 0), 0) * 100) / 100;
};
const statistik = ({ sd, eintraege = [], antraege = [], konfig = {} }) => {
  const s = firmenSeaue({ sd, antraege, buero: eintraege, bueroKonfig: konfig, periode: "monat", anker: "2026-10-15" });
  return { kategorien: s.kategorien, buero: s.buero, summe: Math.round((s.kategorien + s.buero) * 100) / 100 };
};
const ma = (id, name, vertrag) => ({ id, name, einsatzbereich: "buero", einsatzbereichAb: "2026-01-01", eintritt: "2026-01-01", vertrag });
const sdVon = (m, regeln = {}) => ({ mitarbeiter: [m], loehne: { [m.id]: { std: 20 } }, zuschlaege: { feiertage: [] }, absenzRegeln: regeln });
const tage = (maId, ds) => ds.map((d, i) => ({ id: maId + i, maId, datum: d, stunden: 4, von: "08:00", bis: "12:00", geprueft: true }));

describe("AUDIT reste2 ② · coût Büro Statistik == paie Büro", () => {
  it("Teilzeit Büro 20 h/sem., 2 j validés + 2 j Urlaub : Statistik == 320 € payés (Urlaub à 4 h, pas 8 h)", () => {
    const INA = ma("i1", "P-Ina", "teilzeit_80"); const w = { sd: sdVon(INA, { teilzeit_80: { urlaub: true, krank: false } }),
      eintraege: tage("i1", ["2026-10-05", "2026-10-06"]),
      antraege: [{ id: "u1", typ: "urlaub", status: "genehmigt", name: "P-Ina", maId: "i1", von: "2026-10-12", bis: "2026-10-13" }],
      konfig: { i1: { modus: "stunden", stundenWoche: 20, ts: "2026-01-01T00:00:00Z" } } };
    expect(bezahlt(w)).toBe(320);
    expect(statistik(w).summe).toBe(bezahlt(w));   // mesuré : 480 (Urlaub 2 × 8 h × 20 €)
  });
  it("Büro Fixgehalt 2 500 €, 3 j Urlaub : Statistik == 2 500 € (le fixe couvre l'absence)", () => {
    const FIX = ma("f1", "P-Fix", "vollzeit_168"); const w = { sd: sdVon(FIX),
      antraege: [{ id: "u2", typ: "urlaub", status: "genehmigt", name: "P-Fix", maId: "f1", von: "2026-10-19", bis: "2026-10-21" }],
      konfig: { f1: { modus: "fix", fixgehalt: 2500, ts: "2026-01-01T00:00:00Z" } } };
    expect(bezahlt(w)).toBe(2500);
    expect(statistik(w).summe).toBe(bezahlt(w));   // mesuré : 2 980 (+ 3 × 8 h × 20 € comptés deux fois)
  });
  it("Teilzeit_80 Büro, grille krank=false, 2 j Krank : Statistik == ce que la paie Büro verse (160 €, R355 Nachtrag)", () => {
    const TINA = ma("t1", "P-Tina", "teilzeit_80"); const w = { sd: sdVon(TINA, { teilzeit_80: { krank: false, urlaub: false } }),
      antraege: [{ id: "k1", typ: "krank", status: "genehmigt", name: "P-Tina", maId: "t1", von: "2026-10-20", bis: "2026-10-21" }],
      konfig: { t1: { modus: "stunden", stundenWoche: 20, ts: "2026-01-01T00:00:00Z" } } };
    expect(bezahlt(w)).toBe(160);
    expect(statistik(w).summe).toBe(bezahlt(w));   // mesuré : 0 (la Statistik applique la grille, la paie force Krank)
  });
  it("témoin : Urlaub non payé par la grille (teilzeit_80.urlaub=false) → 0 € des deux côtés", () => {
    const UWE = ma("w1", "P-Uwe", "teilzeit_80"); const w = { sd: sdVon(UWE, { teilzeit_80: { krank: false, urlaub: false } }),
      antraege: [{ id: "u3", typ: "urlaub", status: "genehmigt", name: "P-Uwe", maId: "w1", von: "2026-10-12", bis: "2026-10-13" }],
      konfig: { w1: { modus: "stunden", stundenWoche: 20, ts: "2026-01-01T00:00:00Z" } } };
    expect(bezahlt(w)).toBe(0);
    expect(statistik(w).summe).toBe(0);
  });
  it("témoin : Vollzeit Büro 40 h/sem. (Soll/Tag 8 h), 2 j Urlaub + 2 j validés → mêmes €", () => {
    const VOLL = ma("v1", "P-Vera", "vollzeit_168"); const w = { sd: sdVon(VOLL),
      eintraege: tage("v1", ["2026-10-05", "2026-10-06"]),
      antraege: [{ id: "u4", typ: "urlaub", status: "genehmigt", name: "P-Vera", maId: "v1", von: "2026-10-12", bis: "2026-10-13" }],
      konfig: { v1: { modus: "stunden", stundenWoche: 40, ts: "2026-01-01T00:00:00Z" } } };
    expect(statistik(w).summe).toBe(bezahlt(w));
  });
});
