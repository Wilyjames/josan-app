// ============================================================
//  03.09.2026 — Q23 BIS : LE MOTEUR D'ARGENT RANGE LE CARBURANT SOUS SON JOUR,
//  ET LA DÉMO LE MONTRE.
//
//  CE QUE MESURAIT L'ÉTAT D'AVANT (deux défauts, un par fichier).
//
//  ① `buildGeld` (src/lib/geld.js). Q23, ce matin, a fait écrire à
//     `calcFuelWeek` une répartition JOUR PAR JOUR — `rec.proTag` — dont la
//     somme vaut le total de la semaine au centime. `buildGeld` ne la lisait
//     pas : il continuait d'étaler le TOTAL DE SEMAINE sur tous les Einsätze
//     motorisés au seul prorata de leurs MINUTES. Deux conséquences chiffrées,
//     que ce banc tient ouvertes :
//       · deux Einsätze de MÊME durée recevaient le MÊME carburant, que l'un
//         ait roulé 150 km et l'autre 100 : la distance ne comptait pas, seule
//         la minute comptait ;
//       · une semaine à cheval sur deux mois versait à août des euros brûlés
//         en septembre, et l'écran « mois » n'avait aucun moyen de le savoir.
//
//  ② `demoData` (src/lib/demoData.js). L'entrée `fuelwk` de la démo était
//     écrite à la main — `{km:390, l:31.2, eur:62.4}` — SANS `proTag`. La
//     démo est tout ce qu'un visiteur voit avant de travailler : elle montrait
//     donc la seule vue qui n'existe plus depuis ce matin, et les écrans
//     « jour » / « mois » du carburant y restaient vides.
//
//  LA RÈGLE POSÉE. Quand `rec.proTag` existe et que la semaine sait dater tous
//  ses Einsätze, l'euro d'un JOUR va aux Einsätze DE CE JOUR (au prorata de
//  leurs minutes à l'intérieur du jour) ; sinon l'ancien prorata de semaine,
//  mot pour mot. `buildGeld(...).fuelModus[semaine]` DIT laquelle a servi et
//  pourquoi — sans ce mot, un écran qui affiche « pro Tag » l'affirmerait
//  aussi d'une semaine d'avant Q23, qui n'a jamais eu qu'une moyenne.
//
//  L'INVARIANT QUI COÛTE, et que chaque cas ci-dessous revérifie : LE TOTAL NE
//  BOUGE PAS D'UN CENTIME. Il ne suffit pas de partager par jour — `proTag`
//  connaît le jour d'une Schicht que `valid` écarte (stornierte, non
//  confirmée), et cet euro-là doit rester dans la semaine au lieu de
//  s'évaporer. C'est le seul endroit où une répartition peut perdre de
//  l'argent en silence.
//
//  RÉFÉRENCE : décision de le propriétaire du 03.09.2026 (Q23), et l'en-tête de
//  `calcFuelWeek` qui en énonce le contrat — jamais son implémentation.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { buildGeld } from "../geld.js";
import { demoData } from "../demoData.js";
import { normSd, setPausenregel, PAUSE_DEF } from "../lohn.js";
import { isoDay } from "../dates.js";

beforeEach(() => setPausenregel(PAUSE_DEF()));

const WT = "13.07-19.07.26";
const MONTAG = new Date(2026, 6, 13);
const TAG = (d) => isoDay(new Date(2026, 6, 13 + d));

const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
const leerPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Une semaine de trois jours motorisés — lundi (450 min), mardi (450 min) et
 *  mercredi DEUX voitures (450 + 240 min) — plus, au jeudi, une Schicht
 *  STORNIERTE que `valid` écarte : c'est elle qui fait de la renormalisation
 *  une question d'argent et non de style. */
function mkData({ stornoDonnerstag = true } = {}) {
  const mkBlock = () => ({
    addr: "Gleis 3", rechnr: "", titles: Array(7).fill("Köln Süd"),
    days: Array(7).fill(null).map(() => leerTag()), pers: [leerPers()], mat: [],
  });
  const b = mkBlock();                      // Köln Süd — 8 h par jour (450 min nets)
  const setz = (blk, d, u, st) => { blk.days[d] = { ...blk.days[d], uhrzeit: u, kunde: "DB Netz", status: st || "" }; };
  [0, 1, 2].forEach((d) => { setz(b, d, "07:00 - 15:00"); b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "x" }; });
  if (stornoDonnerstag) {
    setz(b, 3, "07:00 - 15:00", "Storniert");
    b.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "x" };
  }
  // Mercredi, un SECOND Kasten : Eva ne roule que 4 h (240 min nets, aucune
  // pause). Elle est là pour que le partage À L'INTÉRIEUR d'un jour se mesure
  // sur des minutes DIFFÉRENTES — deux parts égales ne prouveraient rien.
  const b2 = mkBlock();
  setz(b2, 2, "07:00 - 11:00");
  b2.pers[0].perDay[2] = { funktion: "100 SI", gemeldet: "Eva Klein", abgerechnet: "", auto: "x" };
  const sd = normSd({
    mitarbeiter: [{ id: "m1", name: "Max Muster", start: "Speyer" }, { id: "m2", name: "Eva Klein", start: "Speyer" }],
    loehne: { m1: { std: 18 }, m2: { std: 18 } }, verbrauch: 8, preis: 2,
  });
  return { weeks: [{ tag: WT, monday: MONTAG.toISOString(), blocks: [b, b2] }], stammdaten: sd };
}

/** `{km,l,eur,n}` d'un jour, au tarif de la maison (8 l/100 km, 2,00 €/l). */
const tagRec = (km, n = 1) => ({ km, l: Math.round(km * 8 / 100 * 10) / 10, eur: Math.round(km * 8 / 100 * 2 * 100) / 100, n });

/** La semaine complète : 150 km lundi, 100 mardi, 200 mercredi, 50 jeudi
 *  (le jeudi STORNIERTE — de l'argent sans destinataire dans `valid`). */
function mkFuelwk(over) {
  const proTag = { [TAG(0)]: tagRec(150), [TAG(1)]: tagRec(100), [TAG(2)]: tagRec(200, 2), [TAG(3)]: tagRec(50) };
  const km = 500, l = 40, eur = 80;
  return { [WT]: { km, l, eur, n: 5, fails: 0, proTag, proTagVollstaendig: true, undatiert: 0, ...(over || {}) } };
}

const cent = (x) => Math.round((+x || 0) * 100);
const summeFuel = (G) => Object.values(G.fuelBy).reduce((s, v) => s + v, 0);
const EID = (d, bi = 0) => `${WT}_${bi}_${d}_0`;

describe("Q23 bis · buildGeld range le carburant sous le JOUR où il a brûlé", () => {
  it("chaque Einsatz reçoit l'euro de SON jour — jamais la moyenne de la semaine", () => {
    const G = buildGeld(mkData(), null, { fuelwk: mkFuelwk() });
    // Lundi 150 km et mardi 100 km durent EXACTEMENT le même temps : sous
    // l'ancienne règle ils recevaient le même euro. Ils ne le reçoivent plus.
    expect(G.fuelBy[EID(0)]).not.toBeCloseTo(G.fuelBy[EID(1)], 5);
    expect(G.fuelBy[EID(0)] / G.fuelBy[EID(1)]).toBeCloseTo(150 / 100, 6);
  });

  it("LE CONTRAT — le total de la semaine ne bouge pas d'un centime", () => {
    const G = buildGeld(mkData(), null, { fuelwk: mkFuelwk() });
    // 80,00 € entrent, 80,00 € sortent : le jeudi stornierte n'en emporte
    // aucun avec lui, et personne n'en invente.
    expect(cent(summeFuel(G))).toBe(cent(80));
  });

  it("l'ancienne règle et la nouvelle distribuent la MÊME somme — seul le partage change", () => {
    const data = mkData();
    const parTag = buildGeld(data, null, { fuelwk: mkFuelwk() });
    const parWoche = buildGeld(data, null, { fuelwk: mkFuelwk({ proTag: undefined }) });
    expect(cent(summeFuel(parTag))).toBe(cent(summeFuel(parWoche)));
    expect(cent(parTag.fuelBy[EID(0)])).not.toBe(cent(parWoche.fuelBy[EID(0)]));
  });

  it("le jour d'une Schicht STORNIERTE ne s'évapore pas : il se redistribue, et le dit", () => {
    const G = buildGeld(mkData(), null, { fuelwk: mkFuelwk() });
    expect(G.fuelBy[EID(3)]).toBeUndefined();      // le stornierte ne reçoit rien
    expect(G.fuelModus[WT]).toEqual({ modus: "tag", tage: 3, ohneEinsatz: 1, ohneTag: 0 });
    // Les 8,00 € du jeudi sont repartis au prorata des trois jours restants :
    // le lundi passe de 24,00 € (150/500) à 26,67 € (150/450).
    expect(cent(G.fuelBy[EID(0)])).toBe(cent(80 * 150 / 450));
  });

  it("deux voitures le MÊME jour se partagent ce jour-là au prorata des minutes", () => {
    const G = buildGeld(mkData(), null, { fuelwk: mkFuelwk() });
    const max = G.fuelBy[EID(2)], eva = G.fuelBy[EID(2, 1)];
    const tagAnteil = 80 * 200 / 450;                 // la part du mercredi
    expect(cent(max + eva)).toBe(cent(tagAnteil));
    // 450 min contre 240 : la part suit les minutes DANS le jour, pas la
    // semaine — et les deux ensemble ne dépassent jamais leur jour.
    expect(max / eva).toBeCloseTo(450 / 240, 6);
    expect(cent(max)).toBe(cent(tagAnteil * 450 / 690));
  });

  it("`fuelModus` DIT la règle qui a servi — un écran ne doit pas avoir à la deviner", () => {
    const G = buildGeld(mkData(), null, { fuelwk: mkFuelwk() });
    expect(G.fuelModus[WT].modus).toBe("tag");
  });

  it("un motorisé AJOUTÉ après le calcul repart à 0,00 € — et le compteur le dit", () => {
    // Le mardi n'existe pas dans `proTag` : la Schicht a été posée après le
    // calcul du carburant. Elle ne reçoit rien (la mesure ne connaît pas son
    // jour), mais l'argent reste dans la semaine et `ohneTag` la compte —
    // sinon un homme perd sa part sans que rien ne l'annonce.
    const proTag = { [TAG(0)]: tagRec(150), [TAG(2)]: tagRec(200, 2) };
    const G = buildGeld(mkData(), null, { fuelwk: mkFuelwk({ proTag }) });
    expect(G.fuelBy[EID(1)]).toBe(0);
    expect(G.fuelModus[WT]).toEqual({ modus: "tag", tage: 2, ohneEinsatz: 0, ohneTag: 1 });
    expect(cent(summeFuel(G))).toBe(cent(80));
  });
});

describe("Q23 bis · sans jour lisible, l'ancien prorata — et le mot qui l'annonce", () => {
  it("une semaine d'AVANT Q23 (aucun proTag) garde son prorata de minutes", () => {
    const G = buildGeld(mkData(), null, { fuelwk: mkFuelwk({ proTag: undefined, proTagVollstaendig: undefined }) });
    // Quatre motorisés retenus (le jeudi stornierte est écarté) :
    // 450 + 450 + 450 (Max) + 240 (Eva le mercredi) = 1590 min.
    const tot = 450 * 3 + 240;
    expect(cent(G.fuelBy[EID(0)])).toBe(cent(80 * 450 / tot));
    expect(G.fuelModus[WT]).toEqual({ modus: "woche", grund: "kein_pro_tag" });
    expect(cent(summeFuel(G))).toBe(cent(80));
  });

  it("une semaine qui ne sait pas dater tous ses Einsätze ne force AUCUNE somme par jour", () => {
    // Q23 le dit lui-même : `proTagVollstaendig:false` = la répartition est
    // incomplète. On ne la fait pas mentir ici en la renormalisant.
    const G = buildGeld(mkData(), null, { fuelwk: mkFuelwk({ proTagVollstaendig: false, undatiert: 2 }) });
    expect(G.fuelModus[WT]).toEqual({ modus: "woche", grund: "pro_tag_unvollstaendig" });
    expect(cent(summeFuel(G))).toBe(cent(80));
  });

  it("un proTag qui ne rencontre AUCUN Einsatz retenu retombe sur la semaine, sans rien perdre", () => {
    const G = buildGeld(mkData(), null, { fuelwk: mkFuelwk({ proTag: { "2026-01-05": tagRec(500) } }) });
    expect(G.fuelModus[WT]).toEqual({ modus: "woche", grund: "kein_treffer" });
    expect(cent(summeFuel(G))).toBe(cent(80));
  });

  it("un proTag à zéro euro sur tous les jours utiles retombe aussi sur la semaine", () => {
    const proTag = { [TAG(0)]: tagRec(0), [TAG(1)]: tagRec(0), [TAG(2)]: tagRec(0, 2) };
    const G = buildGeld(mkData(), null, { fuelwk: mkFuelwk({ proTag }) });
    expect(G.fuelModus[WT]).toEqual({ modus: "woche", grund: "kein_gewicht" });
    expect(cent(summeFuel(G))).toBe(cent(80));
  });
});

describe("Q23 bis · le scénario « autre prix au litre » partage en LITRES", () => {
  it("le total suit le prix du scénario, et le partage garde la forme des jours", () => {
    const G = buildGeld(mkData(), null, { fuelwk: mkFuelwk(), fuelPreis: 3 });
    expect(cent(summeFuel(G))).toBe(cent(40 * 3));           // 40 l × 3,00 €
    expect(G.fuelModus[WT].modus).toBe("tag");
    // Le lundi garde SA proportion (12 l sur les 36 l des trois jours utiles).
    expect(cent(G.fuelBy[EID(0)])).toBe(cent(120 * 12 / 36));
  });
});

describe("Q23 bis · la démo montre enfin le carburant au jour et au mois", () => {
  const demo = () => {
    const d = demoData();
    return { data: { weeks: d.weeks, stammdaten: d.stammdaten }, S: d.demoStates };
  };

  it("l'entrée fuelwk de la démo porte un proTag, et sa somme EST le total annoncé", () => {
    const { S } = demo();
    const rec = Object.values(S.fuelwk)[0];
    expect(rec.proTag, "sans proTag, les écrans jour et mois restent vides").toBeTruthy();
    const som = (f, e) => Object.values(rec.proTag).reduce((s, v) => s + Math.round((v[f] || 0) * e), 0);
    expect(som("km", 10)).toBe(Math.round(rec.km * 10));
    expect(som("l", 10)).toBe(Math.round(rec.l * 10));
    expect(som("eur", 100)).toBe(Math.round(rec.eur * 100));
    expect(som("n", 1)).toBe(rec.n);
    expect(rec.proTagVollstaendig).toBe(true);
  });

  it("les totaux de la démo n'ont pas bougé — 390 km · 31,2 l · 62,40 €", () => {
    const rec = Object.values(demo().S.fuelwk)[0];
    expect(rec.km).toBe(390);
    expect(rec.l).toBe(31.2);
    expect(rec.eur).toBe(62.4);
  });

  it("chaque jour de la démo porte SA distance — jamais le tiers du total", () => {
    const rec = Object.values(demo().S.fuelwk)[0];
    const kms = Object.values(rec.proTag).map((v) => v.km).sort((a, b) => a - b);
    expect(kms).toEqual([100, 140, 150]);
    expect(kms).not.toContain(130);      // la moyenne n'apparaît nulle part
  });

  it("aucun jour de la démo ne pose des kilomètres sur une Schicht sans carburant", () => {
    // Le vendredi de Wiesloch est « Ausfallschicht bezahlt » (`fuel:false`) :
    // la maison paie l'heure, personne n'a roulé. Aucun euro ne l'attend.
    const { data, S } = demo();
    const G = buildGeld(data, S.finanzen, { fuelwk: S.fuelwk, rechnreg: S.rechnreg, ist: S.ist });
    const wt = Object.keys(S.fuelwk)[0];
    expect(G.fuelModus[wt]).toEqual({ modus: "tag", tage: 3, ohneEinsatz: 0, ohneTag: 0 });
  });

  it("le moteur d'argent de la démo distribue les 62,40 € au jour, sans en perdre un centime", () => {
    const { data, S } = demo();
    const G = buildGeld(data, S.finanzen, { fuelwk: S.fuelwk, rechnreg: S.rechnreg, ist: S.ist });
    const rec = Object.values(S.fuelwk)[0];
    expect(cent(summeFuel(G))).toBe(cent(rec.eur));
    // …et chaque Einsatz motorisé porte l'euro EXACT de son jour, parce qu'il
    // est seul au volant ce jour-là dans la semaine w0.
    const parTag = {};
    G.valid.filter((e) => e.auto && e.wirk.fuel && G.fuelBy[e.id] != null)
      .forEach((e) => { parTag[isoDay(e.date)] = (parTag[isoDay(e.date)] || 0) + G.fuelBy[e.id]; });
    Object.entries(rec.proTag).forEach(([t, v]) => expect(cent(parTag[t]), t).toBe(cent(v.eur)));
  });
});
