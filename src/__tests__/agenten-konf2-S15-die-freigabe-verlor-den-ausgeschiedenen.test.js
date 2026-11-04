import "./_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  S15 — CONFIRMATION KONF2 · « Export unter Beschuss: Loeschung,
//  Konkurrenz, Sprache » (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/
//  S15.confirm.json, ROUGE ; réparation du matin : .../2026-09-05/15.fix.json)
//
//  CE QUE LA CONFIRMATION A RENDU. Le mesureur de la voie 5 n'a pas pu
//  confirmer les lignes (1)(2)(3) de 15.fix.json à l'écran : son acteur dédié
//  P-KETTE-S15-K2 n'a jamais franchi la porte de planification (5/6 documents
//  Pflicht déposés, aucun marqué « geprüft » — décision 13, `auch_fehlend`
//  RESTE, et Bloc 9 exige en plus le contrôle). Sans homme planifié, aucune
//  comparaison avant/après suppression n'était constructible : un ROUGE DE
//  COUVERTURE, pas une contradiction observée du fix. Le fix du matin n'a donc
//  jamais été mis à l'épreuve — ni confirmé, ni infirmé.
//
//  CE QUE LA MACHINE A TROUVÉ EN LE METTANT À L'ÉPREUVE, ET C'EST PIRE QUE
//  CE QUE S15 DÉCRIVAIT. Le fix du matin a fermé « l'homme parti est payé
//  ZÉRO » sur les Einsätze (`lohnVoll` → `lohnStamm`) et sur les deux colonnes
//  d'identité du DATEV et du CSV. Trois portes de la même famille sont
//  restées ouvertes, et l'une d'elles est née le MÊME JOUR à 16 h, avec les
//  décisions 1 et 27 :
//
//   ① LA FREIGABE PERD L'HOMME QUI VIENT DE PARTIR — ET LE 2e FICHIER SORT
//     VIDE. `LohnBereich.jsx#lohnMaId` ne cherchait l'identifiant que dans
//     `sd.mitarbeiter` (les vivants) et retombait sinon sur la clé de nom. Or
//     `state:lohnfreigabe` a rangé la Freigabe sous l'IDENTIFIANT le jour où
//     elle a été donnée. Après `mitarbeiterEntfernen`, la question devient
//     « 2026-09|elena marin » au lieu de « 2026-09|p-kette-s15-elena », la
//     réponse est NON, et les CINQ portes (DATEV décision 1 ; CSV, PDF, Excel,
//     Verlauf-MA décision 27) écartent la ligne et refont leur Summe sans elle.
//     MESURE AVANT RÉPARATION, verbatim :
//       · tri  avant départ `{"rows":1,"ohne":[],"teilweise":false}`
//       · tri  après départ `{"rows":0,"ohne":["Elena Marin"],"teilweise":true}`
//       · CSV du 2e tirage, en entier :
//           "Summe";;0;0.00;0.00;0.00;0.00;0.00;0.00;0.00;0.00;;;;;;
//           "teilweise — 0 von 1 freigegeben"
//         — plus AUCUNE ligne d'homme ;
//       · `datevZeilen(...)` → `[]` — un fichier DATEV VIDE.
//     C'est mot pour mot la signature d'échec que S15 nomme : « Elena absente
//     du 2e fichier · un fichier tronqué ». Le matin l'avait fermée par le
//     bas (elle n'était plus payée zéro) ; 16 h l'a rouverte par le haut
//     (elle n'est plus là du tout).
//
//   ② L'ARGENT DES ABSENCES PAYÉES TOMBE À ZÉRO. `berechneLohnMonat` demandait
//     encore `maByName` pour les catégories (n°224 : UP/Krank/Urlaub/Feiertag/
//     Büro), et `kategorienLohn` lit le taux par `sd.loehne[ma.id]` et le
//     contrat par `ma.vertrag`. Sans fiche : plus d'id → satz 0 ; plus de
//     contrat → `krankBezahlt` (n°64, « Krank payé UNIQUEMENT en Vollzeit »)
//     répond NON à un Vollzeit. MESURE AVANT, sur 8 h Krank + 16 h Urlaub à
//     12,50 € : avant `katStunden 24 · katBetrag 300,00 € · Brutto 1 350,00 €`,
//     après `katStunden 16 · katBetrag 0,00 € · Brutto 1 050,00 €` — 300,00 €
//     d'écart entre deux tirages du MÊME mois.
//
//   ③ LE VERLAUF DU MITARBEITER, quatrième porte de la décision 27, perdait
//     le même argent : `1 150,00 € (dont 100,00 € de Krank)` → `1 050,00 €
//     (0,00 €)`.
//
//  Et un quatrième effet, silencieux : `maId` tombait à `null` sur la ligne du
//  mois. `mitAbzuegen#abzugFuer` ne pouvait plus rejoindre par l'identifiant
//  une coupe arrivée SANS nom (le repli du 03.09) — la retenue rouvrait la
//  ligne fantôme « u-77 » à côté de l'homme, exactement le n°137 refermé ce
//  jour-là.
//
//  LA RÉPARATION NE CRÉE AUCUNE RÈGLE. Elle fait passer les quatre dernières
//  portes par celle que S15 a ouverte le matin — `lohnStamm` : fiche vivante
//  d'abord, registre des départs ensuite, rien du tout si ce nom n'est ni
//  vivant ni parti. `maByName` a quitté `modules/lohn/logic.js`, et
//  l'identité qui porte la Freigabe a déménagé de l'écran à la porte
//  (`logic.js#lohnFreigabeId`), à côté du tri qui la consomme.
//
//  LES GARDES QUI NE S'OUVRENT PAS, tenues plus bas : QUI REVIENT N'EST PLUS
//  PARTI (bloc ⑤) ; le registre ne PROMEUT personne — un Minijob parti n'a
//  toujours pas de Krank payé (bloc ④) ; et `verwaisteLohnsaetze` rend
//  toujours `[]` (doctrine S34 des deux tables séparées, bloc ⑤).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  berechneLohnMonat, mitAbzuegen, csvMonat, datevZeilen, maVerlauf,
  freigabeAuswahl, lohnFreigabeId, freigabeVermerk,
} from "../modules/lohn/logic.js";
import { mitarbeiterEntfernen, verwaisteLohnsaetze } from "../lib/stammdaten.js";
import { statusWirkung } from "../lib/lohn.js";
import { namensSchluessel } from "../lib/format.js";

const MONAT = "2026-09";
const ELENA = "Elena Marin";
const ID_ELENA = "p-kette-s15-elena";
const PNR_ELENA = "P-KETTE-S15-EL";
// 28.10.2026 · EXT-06b (Koordinator #23) — le DATEV ne lit plus que `datevPersonalnr` (1–5 chiffres,
// aucun repli). La promesse de ce banc — la clé ne bascule pas au 2e tirage — se tient sur CE champ.
const DATEV_ELENA = "1501";

/** La troupe P-KETTE de S15, réduite à ce que les portes de l'argent lisent.
 *  Elena : Vollzeit (c'est le contrat qui fait payer le Krank — n°64), taux
 *  12,50 €/h, Steuerklasse 1. */
const SD = () => ({
  mitarbeiter: [
    { id: ID_ELENA, name: ELENA, personalnr: PNR_ELENA, datevPersonalnr: DATEV_ELENA,
      steuerklasse: 1, vertrag: "vollzeit_168" },
  ],
  loehne: { [ID_ELENA]: { std: 12.5 } },
});

/** Dix Schichten de 8 h nettes du 07 au 16.09.2026 : 80 h × 12,50 € =
 *  1 000,00 € de Grundlohn, plus le dimanche 13 (50,00 €). */
const EINSAETZE = Array.from({ length: 10 }, (_, i) => ({
  id: `s15k2-${i}`, date: new Date(2026, 8, 7 + i), name: ELENA, funktion: "100 SI",
  von: "08:00", bis: "16:30", net: 480, uhrzeit: "08:00-16:30", status: "",
  wirk: statusWirkung(""),
}));

/** Les heures PAYÉES du mois (n°224) : 8 h de Krank, 16 h d'Urlaub. */
const KATS_ROH = [
  { kuerzel: "Krank", stunden: 8, datum: "2026-09-21" },
  { kuerzel: "Urlaub", stunden: 16, datum: "2026-09-22" },
];
const KATS = (name = ELENA) => new Map([[namensSchluessel(name), KATS_ROH]]);

const monat = (sd, name = ELENA) => mitAbzuegen(berechneLohnMonat({
  einsaetze: EINSAETZE.map((e) => ({ ...e, name })), sd,
  konfig: { rundung: "euro" }, monat: MONAT, kategorienJeMa: KATS(name),
}), new Map());

const zeileVon = (res, name) => res.rows.find((r) => r.name === name);
const idx = (sd, name) => sd.mitarbeiter.findIndex((m) => m.name === name);

/** La question que l'écran apporte aux cinq portes — la Freigabe a été donnée
 *  la veille, sous l'identifiant que la fiche portait alors. */
const freigabenVom = (sd, name) => {
  const liste = { [`${MONAT}|${lohnFreigabeId(sd, name)}`]: { status: "freigegeben" } };
  return (sdJetzt) => (n) => !!liste[`${MONAT}|${lohnFreigabeId(sdJetzt, n)}`];
};

describe("S15 · KONF2 ① le 1er tirage — ce que le fichier vaut avant le départ", () => {
  it("Elena : 80 h d'Einsätze, 24 h payées d'absence, 1 350,00 € bruts", () => {
    const A = zeileVon(monat(SD()), ELENA);
    expect(A.maId).toBe(ID_ELENA);
    expect(A.grund).toBe(1000);
    expect(A.zuschlagSum).toBe(50);
    expect(A.katStunden).toBe(24);
    expect(A.katBetrag).toBe(300);
    expect(A.brutto).toBe(1350);
    // n°64 : le Krank d'un Vollzeit se paie, et il se paie au Grundlohn nu.
    expect(A.katJe.krank).toEqual({ kuerzel: "Krank", stunden: 8, bezahlt: true, satz: 12.5, summe: 100 });
    expect(A.katJe.urlaub).toEqual({ kuerzel: "Urlaub", stunden: 16, bezahlt: true, satz: 12.5, summe: 200 });
  });

  it("la Freigabe donnée la veille laisse sortir sa ligne : rien n'est filtré", () => {
    const sd = SD();
    const istFrei = freigabenVom(sd, ELENA)(sd);
    const w = freigabeAuswahl(monat(sd), istFrei);
    expect({ rows: w.rows.length, ohne: w.ohneFreigabe, teilweise: w.teilweise })
      .toEqual({ rows: 1, ohne: [], teilweise: false });
  });
});

describe("S15 · KONF2 ② 09:12 — la suppression pendant l'export, et le 2e tirage", () => {
  it("LE COEUR : le 2e fichier n'est pas VIDE — la Freigabe suit l'homme au registre", () => {
    const sd1 = SD();
    const frage = freigabenVom(sd1, ELENA);
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, ELENA), "2026-09-30");
    // La fiche n'est plus là : c'est bien le cas d'espèce de S15.
    expect(sd2.mitarbeiter).toHaveLength(0);
    // AVANT réparation, mesuré : {"rows":0,"ohne":["Elena Marin"],"teilweise":true}.
    const w = freigabeAuswahl(monat(sd2), frage(sd2));
    expect({ rows: w.rows.length, ohne: w.ohneFreigabe, teilweise: w.teilweise })
      .toEqual({ rows: 1, ohne: [], teilweise: false });
  });

  it("le CSV du mois est identique au 1er tirage — ligne pour ligne, au centime", () => {
    const sd1 = SD();
    const frage = freigabenVom(sd1, ELENA);
    const erste = csvMonat(monat(sd1), sd1, null, { istFrei: frage(sd1) });
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, ELENA), "2026-09-30");
    const zweite = csvMonat(monat(sd2), sd2, null, { istFrei: frage(sd2) });
    expect(zweite).toBe(erste);
    // Et il porte bien l'homme, pas seulement une Summe à zéro.
    expect(zweite).toContain('"Elena Marin";1;10;80,00;1000,00;50,00;300,00;1350,00;');
    // La mention de la décision 27 ne paraît PAS : personne n'est resté dehors.
    expect(zweite).not.toContain("teilweise");
  });

  it("le DATEV du 2e tirage porte ses quatre Lohnarten, sa Personalnummer et sa Steuerklasse", () => {
    const sd1 = SD();
    const frage = freigabenVom(sd1, ELENA);
    const erste = datevZeilen(monat(sd1), sd1, { istFrei: frage(sd1) });
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, ELENA), "2026-09-30");
    // AVANT réparation, mesuré : `[]`.
    const zweite = datevZeilen(monat(sd2), sd2, { istFrei: frage(sd2) });
    expect(zweite).toEqual(erste);
    expect(zweite).toHaveLength(4);
    expect(zweite.map((z) => z.lohnart)).toEqual([1000, 1002, 1003, 8101]);
    for (const z of zweite) {
      // Ligne (2) de 15.fix.json, tenue ici aussi : la clé sous laquelle le
      // Steuerberater range l'homme ne bascule pas sur son nom.
      expect(z.personalnr).toBe(DATEV_ELENA);   // EXT-06b 28.10 : la colonne lit datevPersonalnr
      expect(z.steuerklasse).toBe(1);
    }
    expect(zweite.find((z) => z.lohnart === 1002)).toMatchObject({ bezeichnung: "Krank", stunden: 8, betrag: 100 });
  });

  it("l'argent des absences payées ne tombe plus à zéro, et le contrat survit au départ", () => {
    const sd1 = SD();
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, ELENA), "2026-09-30");
    const A = zeileVon(monat(sd2), ELENA);
    // AVANT réparation, mesuré : katStunden 16 · katBetrag 0 · brutto 1050,
    // et `krank: {bezahlt:false, satz:0, summe:0}` — un Vollzeit requalifié.
    expect(A.katStunden).toBe(24);
    expect(A.katBetrag).toBe(300);
    expect(A.brutto).toBe(1350);
    expect(A.katJe.krank).toEqual({ kuerzel: "Krank", stunden: 8, bezahlt: true, satz: 12.5, summe: 100 });
    expect(A.katJe.urlaub).toEqual({ kuerzel: "Urlaub", stunden: 16, bezahlt: true, satz: 12.5, summe: 200 });
    // Ligne (1) de 15.fix.json, au grand complet : le mois entier est le même.
    expect(A.brutto).toBe(zeileVon(monat(sd1), ELENA).brutto);
  });

  it("la ligne garde son identifiant — la coupe sans nom retrouve son homme, pas une ligne fantôme", () => {
    const sd1 = SD();
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, ELENA), "2026-09-30");
    // AVANT réparation, mesuré : `maId: null`.
    expect(zeileVon(monat(sd2), ELENA).maId).toBe(ID_ELENA);
    // La coupe arrivée SANS nom (repli du 03.09) : elle voyage par l'id.
    const jeMa = new Map([[ID_ELENA, 300]]);
    Object.defineProperty(jeMa, "nachId", { value: new Map([[ID_ELENA, ID_ELENA]]), enumerable: false });
    const res = mitAbzuegen(berechneLohnMonat({
      einsaetze: EINSAETZE, sd: sd2, konfig: { rundung: "euro" }, monat: MONAT,
      kategorienJeMa: KATS(),
    }), jeMa);
    // UNE ligne, pas deux : aucune ligne fantôme « p-kette-s15-elena ».
    expect(res.rows).toHaveLength(1);
    expect(res.rows[0].name).toBe(ELENA);
    expect(res.rows[0].abzuege).toBe(300);
    expect(res.rows[0].auszahlung).toBe(1050);
  });
});

describe("S15 · KONF2 ③ le Verlauf du Mitarbeiter — la 4e porte de la décision 27", () => {
  it("le mois d'un homme parti garde ses heures payées", () => {
    const sd1 = SD();
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, ELENA), "2026-09-30");
    const lauf = (sd) => maVerlauf({ einsaetze: EINSAETZE, sd, konfig: { rundung: "euro" },
      name: ELENA, periode: "monat", kategorien: [KATS_ROH[0]] })
      .rows.map((g) => ({ key: g.key, brutto: g.brutto, katBetrag: g.katBetrag }));
    // AVANT réparation, mesuré : avant `1150 / 100`, après `1050 / 0`.
    expect(lauf(sd2)).toEqual(lauf(sd1));
    expect(lauf(sd2)).toEqual([{ key: MONAT, brutto: 1150, katBetrag: 100 }]);
  });
});

describe("S15 · KONF2 ④ le registre ne PROMEUT personne", () => {
  const MINI = "Adem Yilmaz";
  const ID_MINI = "p-kette-s15-mini";
  const SD_MINI = () => ({
    mitarbeiter: [{ id: ID_MINI, name: MINI, personalnr: "P-KETTE-S15-AY",
      steuerklasse: 6, vertrag: "geringfuegig_36" }],
    loehne: { [ID_MINI]: { std: 12.5 } },
  });

  it("un Minijob parti n'a toujours pas de Krank payé (n°64), et son Urlaub reste payé", () => {
    const sd1 = SD_MINI();
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, MINI), "2026-09-30");
    const avant = zeileVon(monat(sd1, MINI), MINI);
    const apres = zeileVon(monat(sd2, MINI), MINI);
    expect(avant.katJe.krank.bezahlt).toBe(false);
    expect(apres.katJe.krank).toEqual(avant.katJe.krank);
    expect(apres.katJe.urlaub).toEqual({ kuerzel: "Urlaub", stunden: 16, bezahlt: true, satz: 12.5, summe: 200 });
    // Le registre RÉTABLIT ce qui était, il n'ajoute rien : même Brutto.
    expect(apres.brutto).toBe(avant.brutto);
    expect(apres.katBetrag).toBe(200);
  });
});

describe("S15 · KONF2 ⑤ les bords que cette réparation n'ouvre pas", () => {
  it("QUI REVIENT N'EST PLUS PARTI — la fiche neuve porte l'identité, pas le registre", () => {
    const sd1 = SD();
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, ELENA), "2026-09-30");
    expect(lohnFreigabeId(sd2, ELENA)).toBe(ID_ELENA);
    const sd3 = { ...sd2, mitarbeiter: [{ id: "p-kette-s15-elena-neu", name: ELENA,
      personalnr: "P-KETTE-S15-EL2", steuerklasse: 1, vertrag: "teilzeit_80" }],
    loehne: { "p-kette-s15-elena-neu": { std: 15 } } };
    // La Freigabe du contrat NEUF ne se range pas sous l'ancien identifiant.
    expect(lohnFreigabeId(sd3, ELENA)).toBe("p-kette-s15-elena-neu");
  });

  it("un nom que personne ne porte, ni vivant ni parti, retombe sur la clé de nom", () => {
    expect(lohnFreigabeId(SD(), "Niemand Da")).toBe(namensSchluessel("Niemand Da"));
    expect(lohnFreigabeId({}, ELENA)).toBe(namensSchluessel(ELENA));
  });

  it("le registre reste À PART de `loehne` — aucun salaire orphelin (doctrine S34)", () => {
    const sd1 = SD();
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, ELENA), "2026-09-30");
    expect(verwaisteLohnsaetze(sd2)).toEqual([]);
    expect(sd2.loehne[ID_ELENA]).toBeUndefined();
    expect(sd2.austritte[ID_ELENA]).toMatchObject({
      name: ELENA, datum: "2026-09-30", personalnr: PNR_ELENA,
      steuerklasse: 1, vertrag: "vollzeit_168", satz: { std: 12.5 },
    });
    // Et `mitarbeiterEntfernen` reste PURE : les Stammdaten donnés ne bougent pas.
    expect(sd1.mitarbeiter).toHaveLength(1);
    expect(sd1.loehne[ID_ELENA]).toEqual({ std: 12.5 });
  });

  it("un départ SANS taux enregistré ne fabrique pas d'argent", () => {
    const sd1 = { mitarbeiter: [{ id: "p-kette-s15-ohne", name: "Ohne Satz",
      personalnr: "P-KETTE-S15-OS", steuerklasse: 1, vertrag: "vollzeit_168" }], loehne: {} };
    const sd2 = mitarbeiterEntfernen(sd1, 0, "2026-09-30");
    const A = zeileVon(monat(sd2, "Ohne Satz"), "Ohne Satz");
    expect(A.brutto).toBe(0);
    expect(A.katBetrag).toBe(0);
    // Il garde tout de même son identité au fichier comptable.
    expect(A.maId).toBe("p-kette-s15-ohne");
  });
});

// ============================================================
//  ⑥ LA LIGNE (3) DU FIX DU MATIN, RECONSTRUITE POUR DE BON — « ohne
//  Zuschläge » SUR UNE AUSFALL-BEZAHLT DE NUIT.
//
//  CE QUE LA CONFIRMATION A ÉCRIT, MOT POUR MOT : « Ligne (3) — un contrat
//  "ohne Zuschlaege" (Minijob) le reste apres le depart, sur une
//  Ausfall-bezahlt de nuit […] cas d'espece precis non construit de toute
//  facon » (S15.confirm.json, `rot`[2]). Elle avait raison DEUX FOIS, et la
//  seconde est un FAUX VERT que ce bloc nomme et remplace :
//
//   · le banc du matin tenait cette ligne par `sd.mitarbeiter[0].vertrag =
//     "minijob"` puis `expect(st.ma.vertrag).toBe("minijob")`
//     (agenten-szenario-s15-export-unter-beschuss.test.js ④). Or « minijob »
//     N'EXISTE PAS dans `VERTRAGSARTEN` (lib/vertrag.js l.20-29) : les deux
//     contrats « ohne Zuschläge » de la maison s'appellent `teilzeit_80_oz`
//     et `teilzeit_100_oz`. `vertragsart("minijob")` rend donc `null`, et
//     `zuschlaegeErlaubt` rend TRUE — « Sans contrat réglé : OUI ». Le banc
//     du matin mesurait la survie d'une CHAÎNE DE CARACTÈRES au registre des
//     départs ; jamais la suppression d'une majoration.
//   · et il ne construisait ni Ausfall bezahlt, ni nuit, ni euro.
//
//  ON CONSTRUIT ICI LE CAS EXACT : une seule Schicht 22:00 → 06:00, 8 h
//  nettes, ANNULÉE MAIS PAYÉE, la case des Konditionen « Ausfall (bezahlt) :
//  Zuschläge einrechnen » COCHÉE. C'est elle, et elle seule, qui rouvre le
//  recalcul de `lohnEinsatz` (logic.js l.191-204) PAR-DESSUS `lohnVoll` —
//  `statusWirkung("Ausfallschicht bezahlt").zuschl` vaut `false`, donc
//  `base.zu` arrive vide et la porte du recalcul est la seule à décider.
//  Cette porte est celle que S15 a déplacée : `zuschlaegeErlaubt((lohnStamm(
//  sd, e.name) || {}).ma)`. Avec `maByName`, la fiche disparue rendait
//  `undefined` → « pas de contrat » → majoration ACCORDÉE : le 2e tirage
//  d'un homme parti s'écartait du 1er de 25,00 € sur UNE nuit.
//
//  ET ON LE TIENT PAR LES DEUX BOUTS, sans quoi un « 0,00 € » ne vaut rien :
//  le MÊME homme, la MÊME Schicht, en `teilzeit_100` (AVEC Zuschläge) doit
//  porter ses 25,00 € de nuit — vivant comme parti. Un zéro qui viendrait de
//  « rien ne s'est déclenché » se lirait alors comme un zéro, pas comme un
//  refus de contrat.
// ============================================================
describe("S15 · KONF2 ⑥ la ligne (3) — « ohne Zuschläge » sur une Ausfall-bezahlt de nuit", () => {
  const OZ = "Petru Ionescu";
  const ID_OZ = "p-kette-s15-oz";
  const SD_OZ = (vertrag) => ({
    mitarbeiter: [{ id: ID_OZ, name: OZ, personalnr: "P-KETTE-S15-PI", datevPersonalnr: "1509",   // EXT-06b 28.10
      steuerklasse: 1, vertrag }],
    loehne: { [ID_OZ]: { std: 12.5 } },
  });
  /** Mardi 08.09.2026, 22:00 → 06:00 : 8 h nettes, ENTIÈREMENT dans la
   *  fenêtre `z-nacht` (22:00-06:00, 25 %). Ni samedi ni dimanche, aucun
   *  Feiertag de septembre — la nuit est la SEULE règle en jeu. */
  const NACHT = [{ id: "s15k2-oz-1", date: new Date(2026, 8, 8), name: OZ,
    funktion: "100 SI", von: "22:00", bis: "06:00", net: 480,
    uhrzeit: "22:00-06:00", status: "Ausfallschicht bezahlt",
    wirk: statusWirkung("Ausfallschicht bezahlt") }];
  const nachtMonat = (sd) => mitAbzuegen(berechneLohnMonat({
    einsaetze: NACHT, sd, monat: MONAT,
    // La case des Konditionen, COCHÉE (n°233) — sans elle rien ne se recalcule.
    konfig: { rundung: "none", ausfallBezahltZuschlaege: true },
  }), new Map());

  it("LA CONTRE-ÉPREUVE D'ABORD : avec Zuschläge, la nuit se paie — 25,00 €, vivant comme parti", () => {
    const sd1 = SD_OZ("teilzeit_100");
    const avant = zeileVon(nachtMonat(sd1), OZ);
    expect(avant.grund).toBe(100);
    expect(avant.zuschlagSum).toBe(25);
    expect(avant.brutto).toBe(125);
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, OZ), "2026-09-30");
    const apres = zeileVon(nachtMonat(sd2), OZ);
    // Le registre RÉTABLIT ce qui était : la porte est bien OUVERTE ici.
    expect(apres.zuschlagSum).toBe(25);
    expect(apres.brutto).toBe(125);
  });

  it("LE COEUR DE LA LIGNE (3) : « ohne Zuschläge » ne majore pas — et ne se remet pas à majorer le jour du départ", () => {
    const sd1 = SD_OZ("teilzeit_100_oz");
    const avant = zeileVon(nachtMonat(sd1), OZ);
    expect(avant.grund).toBe(100);
    expect(avant.zuschlagSum).toBe(0);
    expect(avant.brutto).toBe(100);
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, OZ), "2026-09-30");
    expect(sd2.mitarbeiter).toHaveLength(0);
    const apres = zeileVon(nachtMonat(sd2), OZ);
    // AVANT S15 : plus de fiche → `zuschlaegeErlaubt(undefined)` → true →
    // 25,00 € apparus de rien sur le 2e tirage d'un homme parti.
    expect(apres.zuschlagSum).toBe(0);
    expect(apres.brutto).toBe(100);
    expect(apres.brutto).toBe(avant.brutto);
    // Et le contrat lu au registre est un contrat QUI EXISTE — c'est ce que
    // le banc du matin croyait faire avec « minijob ».
    expect(sd2.austritte[ID_OZ]).toMatchObject({ vertrag: "teilzeit_100_oz" });
  });

  it("l'autre contrat « ohne Zuschläge » de la maison se tient pareil (teilzeit_80_oz)", () => {
    const sd1 = SD_OZ("teilzeit_80_oz");
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, OZ), "2026-09-30");
    expect(zeileVon(nachtMonat(sd2), OZ).zuschlagSum).toBe(0);
  });

  it("le fichier du Steuerberater ne gagne pas une Lohnart 8100 le jour du départ", () => {
    const sd1 = SD_OZ("teilzeit_100_oz");
    const erste = datevZeilen(nachtMonat(sd1), sd1);
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, OZ), "2026-09-30");
    const zweite = datevZeilen(nachtMonat(sd2), sd2);
    expect(zweite).toEqual(erste);
    // Une seule Lohnart : le Grundlohn. Aucune 8100 (Nachtzuschlag).
    expect(zweite.map((z) => z.lohnart)).toEqual([1000]);
    expect(zweite[0]).toMatchObject({ personalnr: "1509", steuerklasse: 1, betrag: 100 });   // EXT-06b 28.10 : datevPersonalnr
  });

  it("le CSV du 2e tirage est identique au 1er, au centime", () => {
    const sd1 = SD_OZ("teilzeit_100_oz");
    const erste = csvMonat(nachtMonat(sd1), sd1, null);
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, OZ), "2026-09-30");
    expect(csvMonat(nachtMonat(sd2), sd2, null)).toBe(erste);
  });
});

// ============================================================
//  ⑦ LA « SUMME » QUE LE PDF ET L'EXCEL IMPRIMENT (décision 27) — le 5e
//  `offen` de S15.fix.json, fermé aussi loin qu'un banc peut le fermer.
//
//  CE QUE L'ÉCRAN FAIT, VERBATIM (LohnBereich.jsx `pdf` l.598-601 et `excel`
//  l.641-644) : `const A0 = freigabeAuswahl(resA, istFreiFuerExport); const
//  S = A0.summe; const vmk = freigabeVermerk(A0, tt);`. Les trois KPI du
//  PDF, sa ligne « Summe », la ligne « Summe » de la feuille Excel et le
//  sous-titre du classeur ne lisent RIEN D'AUTRE que ces deux valeurs. Le
//  document binaire, lui (jsPDF / xlsx), reste à lire à l'écran — c'est ce
//  que l'`offen` garde ouvert. Mais la question qu'il pose, elle, se mesure.
//
//  POURQUOI ELLE COMPTE ICI : c'est le seul endroit où la décision 27 REFAIT
//  un total. Avant S15, un homme parti tombait dans `ohneFreigabe` : le PDF
//  imprimait alors « Mitarbeiter 0 · Brutto-Summe 0,00 € » et la mention
//  « teilweise — 0 von 1 freigegeben » au-dessus d'un tableau VIDE.
// ============================================================
describe("S15 · KONF2 ⑦ la Summe et la mention que le PDF et l'Excel impriment", () => {
  const ALI = "Ali Demir";
  const ID_ALI = "p-kette-s15-ali";
  const SD_ZWEI = () => ({
    mitarbeiter: [
      { id: ID_ELENA, name: ELENA, personalnr: PNR_ELENA, steuerklasse: 1, vertrag: "vollzeit_168" },
      { id: ID_ALI, name: ALI, personalnr: "P-KETTE-S15-AD", steuerklasse: 1, vertrag: "vollzeit_168" },
    ],
    loehne: { [ID_ELENA]: { std: 12.5 }, [ID_ALI]: { std: 12.5 } },
  });
  const monatZwei = (sd) => mitAbzuegen(berechneLohnMonat({
    einsaetze: [...EINSAETZE, ...EINSAETZE.map((e, i) => ({ ...e, id: `s15k2-ali-${i}`, name: ALI }))],
    sd, konfig: { rundung: "euro" }, monat: MONAT, kategorienJeMa: KATS(),
  }), new Map());

  it("le total du document ne bouge pas d'un centime quand l'homme part pendant l'export", () => {
    const sd1 = SD();
    const frage = freigabenVom(sd1, ELENA);
    const S1 = freigabeAuswahl(monat(sd1), frage(sd1)).summe;
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, ELENA), "2026-09-30");
    const A0 = freigabeAuswahl(monat(sd2), frage(sd2));
    // AVANT S15 : `{ mitarbeiter: 0, brutto: 0, katBetrag: 0 }` — les trois
    // KPI du PDF et la ligne « Summe » de l'Excel, à zéro, sur un tableau vide.
    expect(A0.summe).toEqual(S1);
    expect(A0.summe.mitarbeiter).toBe(1);
    expect(A0.summe.brutto).toBe(1350);
    expect(A0.summe.bruttoGerundet).toBe(1350);
    expect(A0.summe.katBetrag).toBe(300);
    expect(A0.summe.netMin).toBe(4800);
    // La mention ne paraît PAS : le document n'est pas amputé (décision 27).
    expect(freigabeVermerk(A0)).toBe("");
    expect(freigabeVermerk(A0, () => "TRADUIT")).toBe("");
  });

  it("un document AMPUTÉ dit son compte juste — le KPI ne promet pas deux hommes au-dessus d'un tableau qui en porte un", () => {
    const sd1 = SD_ZWEI();
    // La Freigabe n'a été donnée qu'à Elena, la veille, sous son identifiant.
    const frage = freigabenVom(sd1, ELENA);
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, ELENA), "2026-09-30");
    const A0 = freigabeAuswahl(monatZwei(sd2), frage(sd2));
    expect(A0.rows.map((A) => A.name)).toEqual([ELENA]);
    expect(A0.ohneFreigabe).toEqual([ALI]);
    expect(A0.teilweise).toBe(true);
    // Le total REFAIT sur les seules lignes emportées — Ali (1 050,00 €) n'y est pas.
    expect(A0.summe.mitarbeiter).toBe(1);
    expect(A0.summe.brutto).toBe(1350);
    expect(A0.summe.katBetrag).toBe(300);
    expect(A0.summe.grund).toBe(1000);
    expect(A0.summe.zuschlagSum).toBe(50);
    // Et la mention paraît, avec les DEUX nombres du document.
    expect(freigabeVermerk(A0)).toBe("teilweise — 1 von 2 freigegeben");
  });

  it("la mention du PDF et de l'Excel se lit dans la langue du lecteur, les nombres entrés APRÈS la traduction", () => {
    const sd1 = SD_ZWEI();
    const frage = freigabenVom(sd1, ELENA);
    const sd2 = mitarbeiterEntfernen(sd1, idx(sd1, ELENA), "2026-09-30");
    const A0 = freigabeAuswahl(monatZwei(sd2), frage(sd2));
    // Le türkçe range le TOTAL avant le COMPTE — la phrase garde son ordre.
    const tr = (s) => (s === "teilweise — {n} von {m} freigegeben"
      ? "kısmen — {m} kişiden {n} kişi onaylandı" : s);
    expect(freigabeVermerk(A0, tr)).toBe("kısmen — 2 kişiden 1 kişi onaylandı");
    // Le fichier comptable, lui, reste en allemand (R01/A8) : pas de `tt`.
    expect(freigabeVermerk(A0)).toBe("teilweise — 1 von 2 freigegeben");
  });
});
