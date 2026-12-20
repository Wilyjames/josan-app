// ============================================================
//  22.11.2026 · M3.w10d, LOT PAIE (ARGENT) — lohn:gruppe_maid_1122, solde AZK versé par fiche.
//  `nachweisBaustelleFuer` (monatsende.js : Sammel-PDF des Nachweise), `azkKetteSchirm` et
//  `azkGuthabenBezahlbarSchirm` (azkAuszahlungMonat.js : NachweisTab et Sammel-PDF) appelaient la chaîne AZK
//  et `nachweisMonat` par NOM avec le sd complet : le second homonyme recevait le contrat et le taux du premier
//  (`maByName`) et les Schichten des deux. Sous AN et nom partagé : la vue de SA fiche (nachweisFicheSicht).
//  `azkAuszahlungJeMa` / `azkEntscheidUebersicht` (l.115/127/228/235) : déjà par fiche (T3, banc w8 ③) — témoin ici.
//  AUS : aujourd'hui. DONNÉES INVENTÉES, taux inventés.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { normSd } from "../../lib/lohn.js";
import { lohnEinsaetzeAus, kategorienJeMaBauer } from "../../modules/lohn/lohnMonatQuelle.js";
import { azkAuszahlungJeMa, azkKetteSchirm } from "../../modules/lohn/azkAuszahlungMonat.js";
import { nachweisBaustelleFuer } from "../../modules/lohn/monatsende.js";

const KEY = "lohn:gruppe_maid_1122";
const H1 = { id: "erf-gl-1", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const H2 = { id: "erf-gl-2", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const LOEHNE = { [H1.id]: { std: 15 }, [H2.id]: { std: 20 } };
const WOCHEN = ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23"];
const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
// H2 : 6 jours × 4 semaines (au-delà du Soll, Aufbau) ; H1 : 1 jour par semaine (sous le Soll).
const ZEILEN = [{ name: H1.name, maId: H1.id, tage: [0] }, { name: H2.name, maId: H2.id, tage: [0, 1, 2, 3, 4, 5] }];
function welt() {
  const weeks = WOCHEN.map((mo) => {
    const b = { titles: Array(7).fill("ERF Musterbaustelle"), days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-15:00", status: "Erfolgreich" })), pers: [] };
    b.pers = ZEILEN.map((z) => ({ perDay: Array.from({ length: 7 }, (_, d) => (z.tage.includes(d) ? { funktion: "100 SI", gemeldet: z.name, abgerechnet: "", auto: "", maId: z.maId } : { ...leer })) }));
    return { tag: "ERF-" + mo, monday: mo + "T00:00:00.000Z", blocks: [b] };
  });
  const sd = normSd({ mitarbeiter: [H1, H2], loehne: LOEHNE });
  return { sd, einsaetze: lohnEinsaetzeAus({ weeks, stammdaten: sd }).map((e) => ({ ...e })) };
}
const setze = (an) => { schalter.an = an ? { [KEY]: true } : {}; };
afterEach(() => { schalter.an = {}; });
const fiche = (sd, id) => sd.mitarbeiter.find((m) => m.id === id);
const zeilen = (n) => (n ? n.zeilen.filter((z) => z.art === "einsatz").length : 0);

describe("AN — deux homonymes : chaque Nachweis du Sammel-PDF et chaque solde AZK versé est celui de SA fiche", () => {
  it("nachweisBaustelleFuer : SES Schichten, SON Aufbau à SON taux", () => {
    setze(true); const w = welt();
    const n1 = nachweisBaustelleFuer({ ma: fiche(w.sd, H1.id), monat: "2026-11", sd: w.sd, einsaetze: w.einsaetze });
    const n2 = nachweisBaustelleFuer({ ma: fiche(w.sd, H2.id), monat: "2026-11", sd: w.sd, einsaetze: w.einsaetze });
    expect([zeilen(n1), zeilen(n2)]).toEqual([4, 24]);
    const a2 = n2.azk && n2.azk.auszahlung;
    expect(a2 && a2.aufbauStunden).toBeGreaterThan(0);
    expect(a2.aufbauEuro / a2.aufbauStunden).toBeCloseTo(20, 5);   // SON taux, pas les 15 € de l'homonyme
    const a1 = n1.azk && n1.azk.auszahlung;
    expect(!a1 || !(a1.aufbauStunden > 0)).toBe(true);            // H1, sous le Soll : rien à retenir
  });
  it("azkKetteSchirm (décembre) : l'Aufbau de novembre versé à H2 seul, à la même hauteur que la chaîne par fiche", () => {
    setze(true); const w = welt();
    const k1 = azkKetteSchirm({ monat: "2026-12", ma: fiche(w.sd, H1.id), sd: w.sd, einsaetze: w.einsaetze });
    const k2 = azkKetteSchirm({ monat: "2026-12", ma: fiche(w.sd, H2.id), sd: w.sd, einsaetze: w.einsaetze });
    expect(k1.vormonatAufbau).toBe(0);
    expect(k2.vormonatAufbau).toBeGreaterThan(0);
    const nov = nachweisBaustelleFuer({ ma: fiche(w.sd, H2.id), monat: "2026-11", sd: w.sd, einsaetze: w.einsaetze });
    expect(k2.vormonatAufbau).toBeCloseTo(nov.azk.auszahlung.aufbauStunden, 5);
  });
  it("témoin : azkAuszahlungJeMa (déjà par fiche, T3) — H2 à 20 €", () => {
    setze(true); const w = welt();
    const out = azkAuszahlungJeMa({ monat: "2026-11", sd: w.sd, einsaetze: w.einsaetze, kategorienJeMaFuer: kategorienJeMaBauer({ sd: w.sd, einsaetze: w.einsaetze }), personal: [H1, H2] });
    const a = out.get("#" + H2.id);
    expect(a && a.aufbauEuro / a.aufbauStunden).toBeCloseTo(20, 5);
  });
});
