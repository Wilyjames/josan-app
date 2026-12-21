// ============================================================
//  22.11.2026 · M3.w13d, LOT PAIE — lohn:gruppe_maid_1122 : la ligne de synthèse « Mindestvergütung 8 h » de l'écran
//  legacy (App.jsx, Lohn-Monat > Verlauf) : `mindestJeTagJeFiche`.
//   AUS (épinglé) : un seul calcul sur les Einsätze des deux homonymes, au taux du premier — comme aujourd'hui.
//   AN et nom partagé : un calcul PAR FICHE (son taux, son contrat, ses Sonderfälle), puis la somme.
//   Nom non partagé : AUS = AN (md5).
//  DONNÉES INVENTÉES (noms « Erfunden … », taux fictifs).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createHash } from "node:crypto";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { normSd, lohnVoll } from "../../lib/lohn.js";
import { lohnEinsaetzeAus } from "../../modules/lohn/lohnMonatQuelle.js";
import { mindestJeTag, mindestZeile, lohnSonderfallKey } from "../../modules/lohn/logic.js";
const Z = await import("../../modules/lohn/lohnGruppeSonderfall.js");

const KEY = "lohn:gruppe_maid_1122";
const H1 = { id: "erf-gl-1", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const H2 = { id: "erf-gl-2", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const SOLO = { id: "erf-solo", name: "Erfunden Solo", vertrag: "vollzeit_168" };
const LOEHNE = { [H1.id]: { std: 15 }, [H2.id]: { std: 20 }, [SOLO.id]: { std: 18 } };
const WOCHE = { tag: "ERF-2026-11-16", monday: "2026-11-16T00:00:00.000Z" };
const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
function welt(mitarbeiter, zeilen) {
  const b = { titles: Array(7).fill("ERF Musterbaustelle"), days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-10:00", status: "Erfolgreich" })), pers: [] };
  b.pers = zeilen.map((z) => ({ perDay: Array.from({ length: 7 }, (_, d) => (z.tage.includes(d) ? { funktion: "100 SI", gemeldet: z.name, abgerechnet: "", auto: "", maId: z.maId || "" } : { ...leer })) }));
  const sd = normSd({ mitarbeiter, loehne: LOEHNE });
  return { einsaetze: lohnEinsaetzeAus({ weeks: [{ tag: WOCHE.tag, monday: WOCHE.monday, blocks: [b] }], stammdaten: sd }), sd };
}
const zeile = (e, sdF) => mindestZeile(e, lohnVoll(sdF, e, e.date, undefined), undefined);
const heute = (w, name, karte) => mindestJeTag(w.einsaetze.filter((e) => e.name === name).map((e) => zeile(e, w.sd)), { name, sonderfaelle: karte, sd: w.sd });
const neu = (w, name, karte) => Z.mindestJeTagJeFiche(w.einsaetze.filter((e) => e.name === name), { name, sonderfaelle: karte, sd: w.sd, zeile });
const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");
afterEach(() => { schalter.an = {}; });

const W = () => welt([H1, H2, SOLO], [{ name: H1.name, maId: H1.id, tage: [0, 1] }, { name: H2.name, maId: H2.id, tage: [0] }, { name: SOLO.name, maId: SOLO.id, tage: [0] }]);
const fiche = (w, ma, karte) => mindestJeTag(w.einsaetze.filter((e) => e.maId === ma.id).map((e) => zeile(e, normSd({ mitarbeiter: [ma], loehne: LOEHNE }))), { name: ma.name, sonderfaelle: karte, sd: normSd({ mitarbeiter: [ma], loehne: LOEHNE }) });

describe("ligne de synthèse legacy", () => {
  it("AUS (épinglé) : le calcul d'aujourd'hui, à l'octet", () => {
    const w = W();
    expect(md5(neu(w, H1.name, {}))).toBe(md5(heute(w, H1.name, {})));
  });
  it("AN, nom partagé : somme des calculs par fiche (chacune à SON taux)", () => {
    const w = W(); schalter.an = { [KEY]: true };
    const r = neu(w, H1.name, {}), a = fiche(w, H1, {}), b = fiche(w, H2, {});
    expect(r.eur).toBeCloseTo(a.eur + b.eur, 6);
    expect(r.tage.length).toBe(a.tage.length + b.tage.length);
    expect(r.eur).not.toBeCloseTo(heute(w, H1.name, {}).eur, 2);
  });
  it("AN : le Sonderfall « #H2 » ne retire le plancher qu'à H2", () => {
    const w = W(); schalter.an = { [KEY]: true };
    const karte = { [lohnSonderfallKey("#" + H2.id, "2026-11-16")]: { grund: "Erfunden" } };
    const r = neu(w, H1.name, karte);
    expect(r.sonder).toBe(1);
    expect(r.eur).toBeCloseTo(fiche(w, H1, {}).eur, 6);
  });
  it("nom non partagé : AUS = AN", () => {
    const w = W(); const aus = neu(w, SOLO.name, {}); schalter.an = { [KEY]: true };
    expect(md5(neu(w, SOLO.name, {}))).toBe(md5(aus));
  });
});
