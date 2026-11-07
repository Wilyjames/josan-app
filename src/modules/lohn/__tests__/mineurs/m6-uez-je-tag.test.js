// 07.11.2026 · MINEURS PAIE m6 (AUDIT-lohn volet-calcul C7) — l'ÜZ 25 % se juge PAR JOUR, plus par Einsatz.
// Sources : KONFORMITAET.md (04.11, la plus récente) « ÜZ 25 % über 8 h netto je Tag » ; le type de règle s'appelle
// « Überstunden (nach X h/Tag) » ; les fiches réelles portent une ligne par jour. La lecture « par mission » (QCM, 30.10)
// est plus ancienne. Même chemin que L-M4 (VMA par jour civil). MONDE INVENTÉ (_audit-welt.js).
import { describe, it, expect } from "vitest";
import { berechneLohnMonat } from "../../logic.js";
import { nachweisMonat } from "../../nachweis.js";
import { mitUezTagesVorlauf } from "../../../../lib/lohn.js";
import { sdMit, schicht, NAME } from "../audit/_audit-welt.js";

const MONAT = "2026-10";
const lohn = (es) => berechneLohnMonat({ einsaetze: es, sd: sdMit(), konfig: { nurBestaetigt: false }, monat: MONAT }).rows[0];
const uezEur = (row) => Object.values(row.zuschlaege || {}).filter((z) => /Überstunden|ÜZ/i.test(z.name)).reduce((s, z) => s + (+z.eur || 0), 0);

describe("m6 · ÜZ au-delà de 8 h nettes PAR JOUR", () => {
  const ZWEI = () => [schicht(new Date(2026, 9, 6), "06:00", "12:00"), schicht(new Date(2026, 9, 6), "13:00", "19:00")];   // mar. 06.10 : 6 h + 6 h = 12 h
  it("deux Einsätze de 6 h le même jour : 4 h d'ÜZ × 25 % × 20 € = 20 € (Lohn-Monat et Nachweis)", () => {
    const es = ZWEI();
    expect(uezEur(lohn(es))).toBe(20);
    const N = nachweisMonat({ monat: MONAT, name: NAME, sd: sdMit(), einsaetze: es });
    expect(N.lohnkosten.zuschlaege.uez).toMatchObject({ stunden: 4, summe: 20 });
  });
  it("témoins : un Einsatz de 10 h → 2 h ; deux jours de 6 h → 0", () => {
    expect(uezEur(lohn([schicht(new Date(2026, 9, 7), "06:00", "17:00")]))).toBe(10);
    expect(uezEur(lohn([schicht(new Date(2026, 9, 6), "06:00", "12:00"), schicht(new Date(2026, 9, 7), "06:00", "12:00")]))).toBe(0);
  });
  it("VERDICT C.rel-lohn T1, sonde S7 : 06–16 + 17–20 le même jour : ÜZ = (Σ net − 8 h) une seule fois, jamais (net₁ − 8) + (Σ − 8)", () => {
    const es = [schicht(new Date(2026, 9, 8), "06:00", "16:00"), schicht(new Date(2026, 9, 8), "17:00", "20:00")];
    const [n1, n2] = es.map((e) => e.net / 60);   // 06–16 : net après la pause légale ; 17–20 : 3 h
    expect(n1).toBeGreaterThan(8);   // la première Schicht dépasse SEULE les 8 h : c'est le cas qui double-comptait
    expect(uezEur(lohn(es))).toBe(Math.round((n1 + n2 - 8) * 0.25 * 20 * 100) / 100);
    expect(uezEur(lohn(es))).not.toBe(Math.round(((n1 - 8) + (n1 + n2 - 8)) * 0.25 * 20 * 100) / 100);
  });
  it("le Vorlauf ne dépend pas de l'ordre de la liste : l'ÜZ va au dernier Einsatz du jour", () => {
    const es = mitUezTagesVorlauf(ZWEI().reverse());
    const spaet = es.find((e) => e.von === "13:00"), frueh = es.find((e) => e.von === "06:00");
    expect(frueh.uezVorlaufMin).toBe(0);
    expect(spaet.uezVorlaufMin).toBe(360);
  });
});

describe("m6 · les écrans d'App.jsx passent par le même Vorlauf (jeton A 20261107T071426Z, L290/16143/16597)", () => {
  it("le bulletin PDF et la liste par personne (Verlauf, détail du mois) appellent mitUezTagesVorlauf", async () => {
    const { readFileSync } = await import("node:fs");
    const roh = readFileSync(new URL("../../../../legacy/App.jsx", import.meta.url), "utf8"), src = roh.split("\n");
    expect((roh.match(/\n/g) || []).length).toBe(22520);
    expect(src[289]).toMatch(/mitUezTagesVorlauf, istEinsatz \} from "\.\.\/lib\/lohn\.js"/);
    expect(src[16142]).toMatch(/^ {2}const all=mitUezTagesVorlauf\(allEinsaetze\(data\)/);
    expect(src[16596]).toMatch(/^ {2}const maAll=useMemo\(\(\)=>mitUezTagesVorlauf\(/);
  });
});
