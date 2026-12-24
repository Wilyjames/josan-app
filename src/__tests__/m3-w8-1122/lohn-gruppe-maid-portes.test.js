// ============================================================
//  22.11.2026 · M3.w8, LOT PAIE — lohn:gruppe_maid_1122, LES PORTES ENCORE PAR NOM (train T3).
//  Sous AN, `berechneLohnMonat` sépare deux homonymes (n°1029). Les portes qui lui livrent des cartes par
//  Mitarbeiter les rangeaient encore par NOM : l'une écrasait l'autre, ou tombait sur la ligne à part.
//   ① kategorienJeMaBauer : une carte par FICHE (« #id » pour un homonyme), chaque ligne paie SES catégories à SON taux ;
//   ② lohnAusgleich : une entrée par FICHE (clé relue par berechneLohnMonat) ;
//   ③ azkAuszahlungJeMa : une entrée par FICHE, sur les seuls Einsätze de la fiche ;
//   ④ la photo de clôture (schnappschuss) : une ligne par fiche, chacune son maId (témoin) ;
//   ⑤ monde SANS homonyme : AUS = AN = base, à l'octet (md5), pour chaque porte.
//  DONNÉES INVENTÉES (noms « Erfunden … », taux fictifs). Aucun montant réel.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createHash } from "node:crypto";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { normSd } from "../../lib/lohn.js";
import { lohnEinsaetzeAus, lohnMonatKonfig, kategorienJeMaBauer } from "../../modules/lohn/lohnMonatQuelle.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { lohnAusgleich } from "../../modules/lohn/lohnAusgleich.js";
import { azkAuszahlungJeMa } from "../../modules/lohn/azkAuszahlungMonat.js";
import { schnappschuss } from "../../modules/abschluss/logic.js";

const KEY = "lohn:gruppe_maid_1122";
const H1 = { id: "erf-gl-1", name: "Erfunden Gleichname", vertrag: "vollzeit_168", datevPersonalnr: "90001" };
const H2 = { id: "erf-gl-2", name: "Erfunden Gleichname", vertrag: "vollzeit_168", datevPersonalnr: "90002" };
const SOLO = { id: "erf-solo", name: "Erfunden Solo", vertrag: "vollzeit_168", datevPersonalnr: "90003" };
const LOEHNE = { [H1.id]: { std: 15 }, [H2.id]: { std: 20 }, [SOLO.id]: { std: 18 } };   // taux inventés
const MONAT = "2026-11";
const WOCHEN = ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23"];
const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };

/** zeilen : [{ name, maId, tage:[0..6] }] ; `wochen` semaines identiques, 07:00-15:00 chaque jour donné. */
function welt(mitarbeiter, zeilen, wochen = 1) {
  const weeks = WOCHEN.slice(0, wochen).map((mo) => {
    const b = { titles: Array(7).fill("ERF Musterbaustelle"), days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-15:00", status: "Erfolgreich" })), pers: [] };
    b.pers = zeilen.map((z) => ({ perDay: Array.from({ length: 7 }, (_, d) => (z.tage.includes(d) ? { funktion: "100 SI", gemeldet: z.name, abgerechnet: "", auto: "", maId: z.maId || "" } : { ...leer })) }));
    return { tag: "ERF-" + mo, monday: mo + "T00:00:00.000Z", blocks: [b] };
  });
  const sd = normSd({ mitarbeiter, loehne: LOEHNE });
  return { data: { weeks, stammdaten: sd }, sd };
}
const md5 = (x) => createHash("md5").update(JSON.stringify(x, (k, v) => (v instanceof Map ? [...v.entries()] : v))).digest("hex");
const setze = (an) => { schalter.an = an ? { [KEY]: true } : {}; };
afterEach(() => { schalter.an = {}; });

// Une Schulung par fiche (mitarbeiterId) : les catégories naissent PAR FICHE en amont, la carte les rangeait par nom.
const SCHULUNGEN = [
  { mitarbeiterId: H1.id, von: "2026-11-04", bis: "2026-11-04", stundenProTag: 8 },
  { mitarbeiterId: H2.id, von: "2026-11-05", bis: "2026-11-06", stundenProTag: 8 },
  { mitarbeiterId: SOLO.id, von: "2026-11-05", bis: "2026-11-05", stundenProTag: 8 },
];
const HOMONYM = [
  { name: H1.name, maId: H1.id, tage: [0] },
  { name: H2.name, maId: H2.id, tage: [1] },
  { name: SOLO.name, maId: SOLO.id, tage: [0] },
];
const OHNE = [{ name: SOLO.name, maId: SOLO.id, tage: [0, 1, 2, 3, 4, 5] }];   // au-delà du Soll : l AZK a quelque chose à dire

function monatKat(w, an) {
  setze(an);
  const einsaetze = lohnEinsaetzeAus(w.data).map((e) => ({ ...e }));
  const kat = kategorienJeMaBauer({ verwaltung: { schulungen: SCHULUNGEN }, sd: w.sd, einsaetze });
  const karte = kat(MONAT);
  const res = berechneLohnMonat({ einsaetze, sd: w.sd, konfig: lohnMonatKonfig({ nurBestaetigt: false }, null), ist: {}, monat: MONAT, kategorienJeMa: karte });
  return { einsaetze, karte, res };
}
const zeileVon = (res, id) => res.rows.find((A) => A.maId === id);

describe("① kategorienJeMaBauer — AN, deux homonymes", () => {
  it("la carte porte UNE entrée par fiche (l'une n'écrase plus l'autre)", () => {
    const { karte } = monatKat(welt([H1, H2, SOLO], HOMONYM), true);
    const gl = [...karte.entries()].filter(([, kats]) => kats.some((k) => k.kuerzel === "UP" && (k.datum === "2026-11-04" || k.datum === "2026-11-06")));
    expect(gl.length).toBe(2);
  });
  it("chaque ligne de paie porte SES catégories à SON taux ; aucune ligne à part", () => {
    const { res } = monatKat(welt([H1, H2, SOLO], HOMONYM), true);
    const a = zeileVon(res, H1.id), b = zeileVon(res, H2.id);
    expect(a.katStunden).toBe(8);
    expect(b.katStunden).toBe(16);
    expect(a.katBetrag).toBe(8 * 15);
    expect(b.katBetrag).toBe(16 * 20);
    expect(res.rows.filter((A) => A.name === H1.name).length).toBe(2);
  });
});

// Photo d'un mois rouvert : chaque homonyme avait été payé, aujourd'hui chacun gagne autre chose.
function abschlussVon(res, delta) {
  return { wiedergeoeffnetAm: "2026-12-02T08:00:00.000Z",
    schnappschuss: { erstelltAm: "2026-12-01T08:00:00.000Z", lohn: { brutto: 0, jeMitarbeiter: res.rows.map((A) => ({ maId: A.maId, name: A.name, brutto: Math.round(((+A.brutto || 0) - (delta[A.maId] || 0)) * 100) / 100 })) } } };
}
describe("② lohnAusgleich — AN, deux homonymes", () => {
  it("une entrée par fiche, et berechneLohnMonat la remet sur la BONNE ligne", () => {
    const w = welt([H1, H2, SOLO], HOMONYM);
    const { einsaetze, res } = monatKat(w, true);
    const aus = lohnAusgleich({ monat: MONAT, abschluss: abschlussVon(res, { [H1.id]: 10, [H2.id]: 20 }), res, sd: w.sd });
    expect(aus.jeMa.size).toBe(2);
    const next = berechneLohnMonat({ einsaetze, sd: w.sd, konfig: lohnMonatKonfig({ nurBestaetigt: false }, null), ist: {}, monat: MONAT, ausgleichJeMa: aus.jeMa });
    expect(zeileVon(next, H1.id).ausgleich).toBe(10);
    expect(zeileVon(next, H2.id).ausgleich).toBe(20);
    expect(next.rows.some((A) => A.ausgleich && !A.maId)).toBe(false);
  });
});

describe("③ azkAuszahlungJeMa — AN, deux homonymes (Aufbau retenu, art folgemonat)", () => {
  it("une entrée par fiche, sur ses seuls Einsätze, à son taux", () => {
    // H1 : 5 jours × 4 semaines (au-delà du Soll) ; H2 : 1 jour par semaine (sous le Soll).
    const w = welt([H1, H2, SOLO], [{ name: H1.name, maId: H1.id, tage: [0, 1, 2, 3, 4, 5] }, { name: H2.name, maId: H2.id, tage: [0] }], 4);
    setze(true);
    const einsaetze = lohnEinsaetzeAus(w.data).map((e) => ({ ...e }));
    const kat = kategorienJeMaBauer({ sd: w.sd, einsaetze });
    const out = azkAuszahlungJeMa({ monat: MONAT, sd: w.sd, einsaetze, kategorienJeMaFuer: kat, personal: [H1, H2] });
    const keys = [...out.keys()];
    expect(keys).toContain("#" + H1.id);
    expect(keys.filter((k) => !k.startsWith("#"))).toEqual([]);
    const a = out.get("#" + H1.id);
    expect(a.aufbauEuro / a.aufbauStunden).toBeCloseTo(15, 5);   // SON taux, pas celui de l'homonyme
  });
});

describe("④ photo de clôture — AN, deux homonymes (témoin)", () => {
  it("deux lignes, chacune son maId", () => {
    const { res } = monatKat(welt([H1, H2, SOLO], HOMONYM), true);
    const s = schnappschuss({ monat: MONAT, lohnRes: res });
    const gl = s.lohn.jeMitarbeiter.filter((z) => z.name === H1.name).map((z) => z.maId).sort();
    expect(gl).toEqual([H1.id, H2.id]);
  });
});

describe("⑤ monde SANS homonyme : AUS = AN, à l'octet", () => {
  const SOLO2 = { id: "erf-solo-2", name: "Erfunden Zweiter", vertrag: "vollzeit_168", datevPersonalnr: "90004" };
  const W = () => welt([SOLO, SOLO2], [...OHNE, { name: SOLO2.name, maId: SOLO2.id, tage: [2] }], 4);
  const alles = (an) => {
    const w = W();
    const { einsaetze, karte, res } = monatKat(w, an);
    const kat = kategorienJeMaBauer({ verwaltung: { schulungen: SCHULUNGEN }, sd: w.sd, einsaetze });
    const azk = azkAuszahlungJeMa({ monat: MONAT, sd: w.sd, einsaetze, kategorienJeMaFuer: kat, personal: [SOLO, SOLO2] });
    const aus = lohnAusgleich({ monat: MONAT, abschluss: abschlussVon(res, { [SOLO.id]: 5 }), res, sd: w.sd });
    const s = schnappschuss({ monat: MONAT, lohnRes: res }); delete s.erstelltAm;
    return { karte: md5(karte), res: md5(res), azk: md5(azk), aus: md5(aus), photo: md5(s) };
  };
  it("catégories, ligne de paie, AZK, Ausgleich, photo : AN = AUS", () => {
    const aus = alles(false), an = alles(true);
    expect(an).toEqual(aus);
  });
  it("AUS = base : empreinte relevée sur la base (avant correctif)", () => {
    expect(alles(false)).toEqual(EMPREINTE_BASE);
  });
  it("AN = base aussi", () => {
    expect(alles(true)).toEqual(EMPREINTE_BASE);
  });
});
// Relevée sur la base m8/pile-2130-t2a-1122 @ b325e7ead2 (AUS), AVANT le correctif.
const EMPREINTE_BASE = { karte: "b9e856b8a52acd2b894b0d4f03d3b114", res: "e4a7ba313296621b867a88652dd7b623", azk: "6835b4c5ed9238689450d1ba67f5dc62", aus: "bcbe1af03bcaf06064f65a68af94f1c3", photo: "40ed4ac866b5024bebcf4f4b5101f730" };   // 24.12.2026 (Z4, ec896fa09c8) : la photo garde aussi le VMA de chaque personne (champ `vma` en plus) ; catégories, paie, AZK et Ausgleich inchangés, à l octet

// ⑥ lnAbgleichVergleich (affichage « vorher/nachher », scripts/daten/cmp-paie-nov.mjs) : une ligne par FICHE.
import { lnAbgleichVergleich } from "../../modules/lohn/lnAbgleichVergleich.js";
function sicherung(mitarbeiter, zeilen) {
  const w = welt(mitarbeiter, zeilen);
  const keys = { "plan:index": w.data.weeks.map((x) => x.tag), "app:stammdaten": { mitarbeiter }, "state:lohnsaetze": { loehne: LOEHNE }, "state:lohnkonfig": { nurBestaetigt: false } };
  for (const x of w.data.weeks) keys["plan:week:" + x.tag] = x;
  return keys;
}
describe("⑥ lnAbgleichVergleich — AN, deux homonymes", () => {
  it("deux lignes « baustelle », une par fiche", () => {
    setze(true);
    const v = lnAbgleichVergleich({ keys: sicherung([H1, H2, SOLO], HOMONYM), monate: [MONAT], bezahltAlt: "aus" });
    const gl = v.zeilen.filter((z) => z.bereich === "baustelle" && z.name === H1.name);
    expect(gl.length).toBe(2);
    expect(gl.map((z) => z.grundlohnNeu).sort((x, y) => x - y)).toEqual([7.5 * 15, 7.5 * 20]);
  });
  it("sans homonyme : AN = AUS, à l'octet", () => {
    const k = () => sicherung([SOLO], OHNE);
    setze(false); const aus = md5(lnAbgleichVergleich({ keys: k(), monate: [MONAT], bezahltAlt: "aus" }));
    setze(true); const an = md5(lnAbgleichVergleich({ keys: k(), monate: [MONAT], bezahltAlt: "aus" }));
    expect(an).toBe(aus);
    expect(aus).toBe(EMPREINTE_LNABGLEICH_BASE);
  });
});
const EMPREINTE_LNABGLEICH_BASE = "e75e1ce8d5236ef7f4d492d94d7b02bf";   // relevée sur la base b325e7ead2 (AUS), avant correctif

// ⑦ voisines de l'AZK qui lisent la même carte : azkKategorienJeMaBauer (Büro/Statistik) et azkEntscheidUebersicht.
import { azkKategorienJeMaBauer, azkEntscheidUebersicht } from "../../modules/lohn/azkAuszahlungMonat.js";
describe("⑦ AZK voisines — AN, deux homonymes", () => {
  it("azkKategorienJeMaBauer : une entrée par fiche", () => {
    const w = welt([H1, H2, SOLO], HOMONYM); setze(true);
    const einsaetze = lohnEinsaetzeAus(w.data).map((e) => ({ ...e }));
    const karte = azkKategorienJeMaBauer({ schulungen: SCHULUNGEN, sd: w.sd, einsaetze })(MONAT);
    expect(karte.size).toBe(3);
  });
  it("azkEntscheidUebersicht : chaque homonyme à SON taux, sur SES heures", () => {
    const w = welt([H1, H2, SOLO], [{ name: H1.name, maId: H1.id, tage: [0, 1, 2, 3, 4, 5] }, { name: H2.name, maId: H2.id, tage: [0, 1, 2, 3, 4, 5] }], 4); setze(true);
    const einsaetze = lohnEinsaetzeAus(w.data).map((e) => ({ ...e }));
    const kat = kategorienJeMaBauer({ sd: w.sd, einsaetze });
    const out = azkEntscheidUebersicht({ monat: MONAT, sd: w.sd, einsaetze, kategorienJeMaFuer: kat, personal: [H1, H2] });
    const a = out.find((z) => z.maId === H1.id), b = out.find((z) => z.maId === H2.id);
    expect([a.grundlohn, b.grundlohn]).toEqual([15, 20]);
    expect(a.ist).toBe(b.ist);   // mêmes jours chacun : la moitié des Einsätze du nom, pas leur somme
    expect(a.ist).toBeLessThan(24 * 8);
  });
});
describe("⑦ AZK voisines — sans homonyme : AUS = AN = base", () => {
  const SOLO2 = { id: "erf-solo-2", name: "Erfunden Zweiter", vertrag: "vollzeit_168", datevPersonalnr: "90004" };
  const tout = (an) => {
    const w = welt([SOLO, SOLO2], [...OHNE, { name: SOLO2.name, maId: SOLO2.id, tage: [2] }], 4); setze(an);
    const einsaetze = lohnEinsaetzeAus(w.data).map((e) => ({ ...e }));
    const karte = azkKategorienJeMaBauer({ schulungen: SCHULUNGEN, sd: w.sd, einsaetze })(MONAT);
    const kat = kategorienJeMaBauer({ verwaltung: { schulungen: SCHULUNGEN }, sd: w.sd, einsaetze });
    const ueb = azkEntscheidUebersicht({ monat: MONAT, sd: w.sd, einsaetze, kategorienJeMaFuer: kat, personal: [SOLO, SOLO2] });
    return { karte: md5(karte), ueb: md5(ueb), n: ueb.length };
  };
  it("AN = AUS = base", () => {
    const aus = tout(false);
    expect(tout(true)).toEqual(aus);
    expect(aus).toEqual(EMPREINTE_AZK_VOISINES_BASE);
  });
});
const EMPREINTE_AZK_VOISINES_BASE = { karte: "b9e856b8a52acd2b894b0d4f03d3b114", ueb: "127dcd3deaf2498bef91761fccb1578c", n: 2 };   // relevée sur la base b325e7ead2 (AUS), avant correctif
