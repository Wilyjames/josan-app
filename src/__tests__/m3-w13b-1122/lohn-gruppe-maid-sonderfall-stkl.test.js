// ============================================================
//  22.11.2026 · M3.w13b, LOT PAIE — lohn:gruppe_maid_1122 : le SONDERFALL et la STEUERKLASSE du CSV suivent la fiche.
//   ① Sonderfall (`state:lohnsonderfall`, clé `<nom>|<jour>`) : AUS, une entrée par le nom vaut pour les DEUX
//      homonymes (épinglé) ; AN, la clé « #<maId>|<jour> » ne retire le plancher qu'à SA fiche, l'entrée par le nom
//      d'un nom partagé n'est attribuée à personne ; nom non partagé : la clé du nom, AUS = AN.
//   ② CSV Lohn-Monat (`csvMonat`) : AUS, la Steuerklasse du premier homonyme sur les deux lignes (épinglé) ; AN,
//      chaque ligne porte celle de SA fiche.
//   ③ monde sans homonyme : AUS = AN (md5 du résultat et du CSV).
//  DONNÉES INVENTÉES (noms « Erfunden … », taux fictifs). Aucun montant réel.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createHash } from "node:crypto";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { normSd } from "../../lib/lohn.js";
import { lohnEinsaetzeAus, lohnMonatKonfig } from "../../modules/lohn/lohnMonatQuelle.js";
import { lohnMonatEinheitlich } from "../../modules/lohn/einheit.js";
import { csvMonat, setLohnSonderfaelle, lohnSonderfallKey } from "../../modules/lohn/logic.js";

const KEY = "lohn:gruppe_maid_1122";
const H1 = { id: "erf-gl-1", name: "Erfunden Gleichname", vertrag: "vollzeit_168", steuerklasse: "1" };
const H2 = { id: "erf-gl-2", name: "Erfunden Gleichname", vertrag: "vollzeit_168", steuerklasse: "3" };
const SOLO = { id: "erf-solo", name: "Erfunden Solo", vertrag: "vollzeit_168", steuerklasse: "4" };
const LOEHNE = { [H1.id]: { std: 15 }, [H2.id]: { std: 20 }, [SOLO.id]: { std: 18 } };   // taux inventés
const WOCHE = { tag: "ERF-2026-11-16", monday: "2026-11-16T00:00:00.000Z", monat: "2026-11" };
const TAG = "2026-11-16";   // lundi : les trois travaillent 3 h (07:00-10:00), sous le plancher de 8 h

const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
function welt(mitarbeiter, zeilen) {
  const b = { titles: Array(7).fill("ERF Musterbaustelle"), days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-10:00", status: "Erfolgreich" })), pers: [] };
  b.pers = zeilen.map((z) => ({ perDay: Array.from({ length: 7 }, (_, d) => (z.tage.includes(d) ? { funktion: "100 SI", gemeldet: z.name, abgerechnet: "", auto: "", maId: z.maId || "" } : { ...leer })) }));
  const sd = normSd({ mitarbeiter, loehne: LOEHNE });
  return { data: { weeks: [{ tag: WOCHE.tag, monday: WOCHE.monday, blocks: [b] }], stammdaten: sd }, sd };
}
function rechne(w, an, karte = {}) {
  schalter.an = an ? { [KEY]: true } : {};
  setLohnSonderfaelle(karte);
  const einsaetze = lohnEinsaetzeAus(w.data).map((e) => ({ ...e }));
  const out = lohnMonatEinheitlich({ einsaetze, sd: w.sd, konfig: lohnMonatKonfig({ nurBestaetigt: false }, null), ist: {}, monat: WOCHE.monat });
  return { res: out.res, csv: csvMonat(out.res, w.sd, null) };
}
const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");
afterEach(() => { schalter.an = {}; setLohnSonderfaelle(null); });

const HOMONYM = [
  { name: H1.name, maId: H1.id, tage: [0] },
  { name: H2.name, maId: H2.id, tage: [0] },
  { name: SOLO.name, maId: SOLO.id, tage: [0] },
];
const zeile = (res, id) => res.rows.find((A) => A.maId === id) || {};
const SF = { grund: "Erfunden", akteur: "Erfunden", ts: "2026-11-22T00:00:00.000Z" };
const nachName = (name) => ({ [lohnSonderfallKey(name, TAG)]: SF });
const nachFiche = (id) => ({ [lohnSonderfallKey("#" + id, TAG)]: SF });

describe("① Sonderfall", () => {
  it("témoin : sans Sonderfall, chaque homonyme reçoit le plancher (AN)", () => {
    const { res } = rechne(welt([H1, H2, SOLO], HOMONYM), true);
    expect(zeile(res, H1.id).mindest).toBeGreaterThan(0);
    expect(zeile(res, H2.id).mindest).toBeGreaterThan(0);
  });
  it("AUS (épinglé) : l'entrée par le nom retire le plancher à la ligne fusionnée", () => {
    const { res } = rechne(welt([H1, H2, SOLO], HOMONYM), false, nachName(H1.name));
    const gl = res.rows.filter((A) => A.name === H1.name);
    expect(gl.length).toBe(1);
    expect(+gl[0].mindest || 0).toBe(0);
  });
  it("AN : « #H2 » retire le plancher à H2 SEULEMENT", () => {
    const { res } = rechne(welt([H1, H2, SOLO], HOMONYM), true, nachFiche(H2.id));
    expect(+zeile(res, H2.id).mindest || 0).toBe(0);
    expect(zeile(res, H1.id).mindest).toBeGreaterThan(0);
  });
  it("AN : « #H1 » retire le plancher à H1 SEULEMENT (la ligne que le nom trouve)", () => {
    const { res } = rechne(welt([H1, H2, SOLO], HOMONYM), true, nachFiche(H1.id));
    expect(+zeile(res, H1.id).mindest || 0).toBe(0);
    expect(zeile(res, H2.id).mindest).toBeGreaterThan(0);
  });
  it("AN : l'entrée par le NOM d'un nom partagé n'est attribuée à aucun des deux", () => {
    const { res } = rechne(welt([H1, H2, SOLO], HOMONYM), true, nachName(H1.name));
    expect(zeile(res, H1.id).mindest).toBeGreaterThan(0);
    expect(zeile(res, H2.id).mindest).toBeGreaterThan(0);
  });
  it("nom non partagé : la clé du nom, AUS = AN", () => {
    const k = nachName(SOLO.name);
    const aus = rechne(welt([H1, H2, SOLO], HOMONYM), false, k), an = rechne(welt([H1, H2, SOLO], HOMONYM), true, k);
    expect(+zeile(an.res, SOLO.id).mindest || 0).toBe(0);
    expect(md5(zeile(an.res, SOLO.id))).toBe(md5(zeile(aus.res, SOLO.id)));
  });
});

describe("② Steuerklasse du CSV Lohn-Monat", () => {
  const stklVon = (csv) => csv.split("\n").filter((l) => l.startsWith('"' + H1.name + '"')).map((l) => l.split(";")[1]);
  it("AUS (épinglé) : une ligne fusionnée, Steuerklasse du premier homonyme", () => {
    expect(stklVon(rechne(welt([H1, H2, SOLO], HOMONYM), false).csv)).toEqual(["1"]);
  });
  it("AN : deux lignes, chacune SA Steuerklasse", () => {
    expect(stklVon(rechne(welt([H1, H2, SOLO], HOMONYM), true).csv).sort()).toEqual(["1", "3"]);
  });
});

describe("③ monde sans homonyme : AUS = AN", () => {
  const SOLO2 = { id: "erf-solo-2", name: "Erfunden Zweiter", vertrag: "vollzeit_168", steuerklasse: "2" };
  const Z = [{ name: SOLO.name, maId: SOLO.id, tage: [0] }, { name: SOLO2.name, maId: SOLO2.id, tage: [0, 1] }];
  it("résultat et CSV identiques, avec et sans Sonderfall par le nom", () => {
    for (const karte of [{}, nachName(SOLO.name)]) {
      const aus = rechne(welt([SOLO, SOLO2], Z), false, karte), an = rechne(welt([SOLO, SOLO2], Z), true, karte);
      expect(md5(an.res)).toBe(md5(aus.res));
      expect(md5(an.csv)).toBe(md5(aus.csv));
    }
  });
});

import { lohnSonderfallNameSchreiben } from "../../modules/lohn/lohnGruppeMaId.js";
describe("④ écriture (sonderfall.js) : le nom de la clé", () => {
  const sd = normSd({ mitarbeiter: [H1, H2, SOLO], loehne: LOEHNE });
  let lu = 0; const sdLesen = async () => { lu += 1; return sd; };
  it("AUS : le nom, sans lire les Stammdaten", async () => {
    schalter.an = {}; lu = 0;
    expect(await lohnSonderfallNameSchreiben({ name: H1.name, maId: H2.id, sdLesen })).toBe(H1.name);
    expect(lu).toBe(0);
  });
  it("AN : nom partagé → « #maId » de la fiche donnée (sans maId : refus, w13c D3) ; nom seul → le nom", async () => {
    schalter.an = { [KEY]: true };
    expect(await lohnSonderfallNameSchreiben({ name: H1.name, maId: H2.id, sdLesen })).toBe("#" + H2.id);
    await expect(lohnSonderfallNameSchreiben({ name: H1.name, sdLesen })).rejects.toThrow(/keine Zuordnung/);
    expect(await lohnSonderfallNameSchreiben({ name: SOLO.name, maId: SOLO.id, sdLesen })).toBe(SOLO.name);
  });
});
