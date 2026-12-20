// ============================================================
//  22.11.2026 · M8 nuit, LOT PAIE (OUI CODER M3) — lohn:gruppe_maid_1122 : la ligne de paie suit la FICHE.
//  Défaut préexistant : `berechneLohnMonat` regroupe par `namensSchluessel(e.name)` et `lohnVoll` lit le taux par
//  le nom (premier homonyme) : deux fiches MA distinctes au même nom → UNE ligne, heures et montants fusionnés.
//   ① AUS = aujourd'hui, ÉPINGLÉ : une ligne fusionnée (3 Einsätze), empreinte md5 relevée sur fd93c08627 ;
//   ② AN : deux lignes, chacune son maId, ses heures, son Grundlohn à SON taux ; la carte legacy en porte deux ;
//      le DATEV donne à chacune SA Personalnummer ;
//   ③ AN : une cellule SANS maId au nom partagé → une ligne à part, sans fiche ni taux, jamais l'homonyme deviné ;
//      sans maId au nom d'UNE fiche → la ligne de cette fiche (repli par le nom) ;
//   ④ monde SANS homonyme : AUS = AN = fd93c08627 (md5 du résultat, de la carte et du DATEV).
//  DONNÉES INVENTÉES (noms « Erfunden … », taux fictifs). Aucun montant réel.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createHash } from "node:crypto";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { normSd } from "../../lib/lohn.js";
import { lohnEinsaetzeAus, lohnMonatKonfig } from "../../modules/lohn/lohnMonatQuelle.js";
import { lohnMonatEinheitlich } from "../../modules/lohn/einheit.js";
import { datevZeilen } from "../../modules/lohn/logic.js";

const KEY = "lohn:gruppe_maid_1122";
const H1 = { id: "erf-gl-1", name: "Erfunden Gleichname", vertrag: "vollzeit_168", datevPersonalnr: "90001" };
const H2 = { id: "erf-gl-2", name: "Erfunden Gleichname", vertrag: "vollzeit_168", datevPersonalnr: "90002" };
const SOLO = { id: "erf-solo", name: "Erfunden Solo", vertrag: "vollzeit_168", datevPersonalnr: "90003" };
const LOEHNE = { [H1.id]: { std: 15 }, [H2.id]: { std: 20 }, [SOLO.id]: { std: 18 } };   // taux inventés
const WOCHE = { tag: "ERF-2026-11-02", monday: "2026-11-02T00:00:00.000Z", monat: "2026-11" };

const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
/** zeilen : [{ name, maId, tage:[0..6] }] — une ligne de personne par entrée, 07:00-15:00 chaque jour donné. */
function welt(mitarbeiter, zeilen) {
  const b = { titles: Array(7).fill("ERF Musterbaustelle"), days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-15:00", status: "Erfolgreich" })), pers: [] };
  b.pers = zeilen.map((z) => ({ perDay: Array.from({ length: 7 }, (_, d) => (z.tage.includes(d) ? { funktion: "100 SI", gemeldet: z.name, abgerechnet: "", auto: "", maId: z.maId || "" } : { ...leer })) }));
  const sd = normSd({ mitarbeiter, loehne: LOEHNE });
  return { data: { weeks: [{ tag: WOCHE.tag, monday: WOCHE.monday, blocks: [b] }], stammdaten: sd }, sd };
}
function rechne(w, an) {
  schalter.an = an ? { [KEY]: true } : {};
  const einsaetze = lohnEinsaetzeAus(w.data).map((e) => ({ ...e }));
  const out = lohnMonatEinheitlich({ einsaetze, sd: w.sd, konfig: lohnMonatKonfig({ nurBestaetigt: false }, null), ist: {}, monat: WOCHE.monat });
  return { ...out, datev: datevZeilen(out.res, w.sd) };
}
const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");
afterEach(() => { schalter.an = {}; });

const HOMONYM = [
  { name: H1.name, maId: H1.id, tage: [0] },
  { name: H2.name, maId: H2.id, tage: [1, 2] },
  { name: SOLO.name, maId: SOLO.id, tage: [0] },
];
const zeileVon = (res, id) => res.rows.find((A) => A.maId === id);

describe("① AUS = aujourd'hui : les deux homonymes FUSIONNÉS (épinglé)", () => {
  it("une seule ligne « Erfunden Gleichname » de 3 Einsätze, au taux du premier homonyme", () => {
    const { res, karte } = rechne(welt([H1, H2, SOLO], HOMONYM), false);
    const gl = res.rows.filter((A) => A.name === H1.name);
    expect(gl.length).toBe(1);
    expect(gl[0].count).toBe(3);
    expect(gl[0].maId).toBe(H1.id);
    expect(gl[0].grund).toBe(337.5);   // 3 × 7,5 h × 15 (taux de H1) — le défaut, épinglé
    expect(Object.keys(karte).length).toBe(2);
  });
  it("empreinte du résultat, de la carte et du DATEV = fd93c08627", () => {
    const r = rechne(welt([H1, H2, SOLO], HOMONYM), false);
    expect({ res: md5(r.res), karte: md5(r.karte), datev: md5(r.datev) }).toEqual(EMPREINTE_HOMONYM_FD93);
  });
});

describe("② AN : deux homonymes, deux lignes", () => {
  it("chacun sa ligne, ses heures et son Grundlohn à son taux", () => {
    const { res } = rechne(welt([H1, H2, SOLO], HOMONYM), true);
    expect(res.rows.filter((A) => A.name === H1.name).length).toBe(2);
    const a = zeileVon(res, H1.id), b = zeileVon(res, H2.id);
    expect([a.count, a.netMin, a.grund]).toEqual([1, 450, 112.5]);   // 7,5 h × 15
    expect([b.count, b.netMin, b.grund]).toEqual([2, 900, 300]);     // 15 h × 20
    expect([a.brutto, b.brutto]).toEqual([112.5, 300]);
    expect(res.summe.brutto).toBe(112.5 + 300 + 135);
    expect(res.summe.mitarbeiter).toBe(3);
  });
  it("la carte legacy (LohnMonatView) porte deux entrées distinctes, chacune son maId", () => {
    const { karte } = rechne(welt([H1, H2, SOLO], HOMONYM), true);
    const gl = Object.entries(karte).filter(([, v]) => v.name === H1.name);
    expect(gl.length).toBe(2);
    expect(gl.map(([, v]) => v.maId).sort()).toEqual([H1.id, H2.id]);
    expect(gl.map(([, v]) => v.count).sort()).toEqual([1, 2]);
  });
  it("le DATEV donne à chaque ligne SA Personalnummer", () => {
    const { datev } = rechne(welt([H1, H2, SOLO], HOMONYM), true);
    const grund = datev.filter((z) => z.lohnart === 1000 && z.name === H1.name).map((z) => [z.personalnr, z.betrag]).sort();
    expect(grund).toEqual([["90001", 112.5], ["90002", 300]]);
  });
});

describe("③ AN : la ligne sans maId", () => {
  it("nom partagé → ligne à part, sans fiche ni taux ; les homonymes n'en reçoivent rien", () => {
    const { res, datev } = rechne(welt([H1, H2, SOLO], [...HOMONYM, { name: H1.name, maId: "", tage: [3] }]), true);
    const gl = res.rows.filter((A) => A.name === H1.name);
    expect(gl.length).toBe(3);
    const offen = gl.find((A) => !A.maId);
    expect([offen.count, offen.ohneSatz, offen.grund, offen.brutto]).toEqual([1, 1, 0, 0]);
    expect([zeileVon(res, H1.id).count, zeileVon(res, H2.id).count]).toEqual([1, 2]);
    expect(datev.filter((z) => z.lohnart === 1000 && z.name === H1.name && !z.personalnr).length).toBe(1);
  });
  it("nom d'UNE fiche → la ligne de cette fiche (repli par le nom)", () => {
    const { res } = rechne(welt([H1, H2, SOLO], [...HOMONYM, { name: SOLO.name, maId: "", tage: [4] }]), true);
    const s = zeileVon(res, SOLO.id);
    expect([s.count, s.grund]).toEqual([2, 270]);   // 2 × 7,5 h × 18
    expect(res.rows.filter((A) => A.name === SOLO.name).length).toBe(1);
  });
});

describe("④ monde SANS homonyme : AUS = AN = fd93c08627", () => {
  const ANDERS = { ...H2, name: "Erfunden Anders" };
  const zeilen = [
    { name: H1.name, maId: H1.id, tage: [0, 3] },
    { name: ANDERS.name, maId: ANDERS.id, tage: [1, 2] },
    { name: SOLO.name, maId: SOLO.id, tage: [0] },
    { name: SOLO.name, maId: "", tage: [4] },        // sans maId, nom d'une seule fiche
    { name: "Erfunden Niemand", maId: "", tage: [5] }, // personne de ce nom
  ];
  it("résultat, carte et DATEV identiques sous AUS et AN, et à l'empreinte de fd93c08627", () => {
    const w = welt([H1, ANDERS, SOLO], zeilen);
    const aus = rechne(w, false), an = rechne(w, true);
    const e = (r) => ({ res: md5(r.res), karte: md5(r.karte), datev: md5(r.datev) });
    expect(e(an)).toEqual(e(aus));
    expect(e(aus)).toEqual(EMPREINTE_SANS_HOMONYME_FD93);
  });
});

// relevées sur fd93c08627 (la prod), avant tout changement de code
const EMPREINTE_HOMONYM_FD93 = { res: "2f066b4316189b0cd7eba478574ca45e", karte: "fcfd8f69fadaaa09ee2a4bfd3456d474", datev: "1aa7740ed0bf7bf46f3b8a2a3910d0da" };
const EMPREINTE_SANS_HOMONYME_FD93 = { res: "6c66c0212d5a62e8871ba9005ac1578b", karte: "5204bd014d3041c055ef985f7aae5f50", datev: "0949938c9ae9b88116db43bef1fc3acf" };
