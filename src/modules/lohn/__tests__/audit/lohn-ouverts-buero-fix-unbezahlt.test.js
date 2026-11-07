// ============================================================
//  LAUF 4 · lohn-ouverts (07.11.2026) — AUDIT m2 / m3 / m12 : le Büro au
//  FIXGEHALT ignorait la grille absenzRegeln, « Unbezahlt frei » et la
//  Wartezeit Krank (EFZG §3 Abs. 3) : `je[maId].fix` court-circuitait
//  bueroAbwesenheitDazu. Règle : un jour d'absence NON payé retire du
//  Fixgehalt (anteilig) la part du jour = Fixgehalt anteilig / Arbeitstage
//  (Mo–Fr) im Arbeitsverhältnis du mois. Un jour payé : rien ne change.
//  Écran (BueroTab), DATEV Büro et Statistik : le même montant. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { bueroLohnMonat, bueroKategorienJeMa, bueroAbwesenheitDazu, bueroDatevZeilen } from "../../buero.js";
import { firmenSeaue } from "../../../statistik/firmenkosten.js";

const MONAT = "2026-10";   // 22 Arbeitstage (Mo–Fr)
const ma = (p = {}) => ({ id: "f1", name: "P-Fixa", einsatzbereich: "buero", einsatzbereichAb: "2026-01-01", eintritt: "2026-01-01", vertrag: "vollzeit", ...p });
const sdVon = (m, regeln = {}) => ({ mitarbeiter: [m], loehne: { f1: { std: 20 } }, zuschlaege: { feiertage: [] }, absenzRegeln: regeln });
const A = (typ, von, bis, extra = {}) => ({ id: typ + von, typ, status: "genehmigt", name: "P-Fixa", maId: "f1", von, bis: bis || von, ...extra });
const K = (fixgehalt = 2200) => ({ f1: { modus: "fix", fixgehalt, ts: "2026-01-01T00:00:00Z" } });

/** l'écran : BueroTab.jsx l.360 */
const schirm = ({ sd, antraege = [], konfig = K(), eintraege = [] }) =>
  bueroAbwesenheitDazu(bueroLohnMonat(eintraege, sd, MONAT, konfig), sd, MONAT, bueroKategorienJeMa({ sd, monat: MONAT, eintraege, antraege, konfig }));
/** la photo / lnAbgleich : bueroLohnMonat(…, kategorienJeMa) */
const foto = ({ sd, antraege = [], konfig = K(), eintraege = [] }) =>
  bueroLohnMonat(eintraege, sd, MONAT, konfig, bueroKategorienJeMa({ sd, monat: MONAT, eintraege, antraege, konfig }));
const datev = (w) => { const z = bueroDatevZeilen(schirm(w), w.sd, MONAT); return z.length ? z[0].betrag : 0; };
const statistik = (w) => firmenSeaue({ sd: w.sd, antraege: w.antraege || [], buero: w.eintraege || [], bueroKonfig: w.konfig || K(), periode: "monat", anker: "2026-10-15" }).buero;
const drei = (w) => { const s = schirm(w).f1.betrag; expect(foto(w).f1.betrag).toBe(s); expect(datev(w)).toBe(s); expect(statistik(w)).toBe(s); return s; };

describe("AUDIT m2/m3/m12 · Fixgehalt Büro : un jour non payé retire sa part", () => {
  it("m2 · grille vollzeit.urlaub=false, 2 j Urlaub : 2200 − 2 × 100 = 2000 € (écran = photo = DATEV = Statistik)", () => {
    const w = { sd: sdVon(ma(), { vollzeit: { urlaub: false } }), antraege: [A("urlaub", "2026-10-12", "2026-10-13")] };
    expect(drei(w)).toBe(2000);
    expect(schirm(w).f1.fixAbzug).toMatchObject({ tage: ["2026-10-12", "2026-10-13"], betrag: 200 });
  });
  it("m3 · « Unbezahlt frei » 1 j : 2100 €", () => {
    const w = { sd: sdVon(ma()), antraege: [A("urlaub", "2026-10-14", "2026-10-14", { art: "Unbezahlt frei" })] };
    expect(drei(w)).toBe(2100);
  });
  it("m12 · Krank en Wartezeit (Eintritt 01.10 → droit le 29.10) : 05–06.10 retirés, 29–30.10 payés", () => {
    const w = { sd: sdVon(ma({ eintritt: "2026-10-01" })), antraege: [A("krank", "2026-10-05", "2026-10-06"), A("krank", "2026-10-29", "2026-10-30")] };
    expect(drei(w)).toBe(2000);
  });
  it("fiche sans vertrag = Vollzeit (R355) : Krank payé, la grille vollzeit s'applique au reste", () => {
    const w = { sd: sdVon(ma({ vertrag: undefined }), { vollzeit: { krank: false, urlaub: false } }), antraege: [A("krank", "2026-10-05"), A("urlaub", "2026-10-07")] };
    expect(drei(w)).toBe(2100);
  });
  it("Teilmonat : Eintritt 16.10, 3100 € → 1600 € ; 1 j unbezahlt = 1600 / 11 Arbeitstage → 1454,55 €", () => {
    const w = { sd: sdVon(ma({ eintritt: "2026-10-16" })), antraege: [A("urlaub", "2026-10-20", "2026-10-20", { art: "unbezahlt" })], konfig: K(3100) };
    expect(schirm(w).f1.betrag).toBe(1454.55);
    expect(datev(w)).toBe(1454.55);
  });
  it("témoin : Urlaub/Krank payés → Fixgehalt intact, pas d'abwesenheit, pas de fixAbzug", () => {
    const w = { sd: sdVon(ma()), antraege: [A("urlaub", "2026-10-12", "2026-10-16"), A("krank", "2026-10-19")] };
    expect(drei(w)).toBe(2200);
    expect(schirm(w).f1.abwesenheit).toBeUndefined();
    expect(schirm(w).f1.fixAbzug).toBeUndefined();
  });
  it("témoin : un jour Büro validé dans l'« unbezahlt » n'est pas retiré", () => {
    const w = { sd: sdVon(ma()), antraege: [A("urlaub", "2026-10-14", "2026-10-15", { art: "unbezahlt" })],
      eintraege: [{ id: "e1", maId: "f1", datum: "2026-10-15", stunden: 8, geprueft: true }] };
    expect(schirm(w).f1.betrag).toBe(2100);
  });
});
