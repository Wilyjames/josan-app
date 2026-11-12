import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  SZENARIO S09 · « Der Cent des Sonntagsabends » (Zuschlaege kumuliert)
//  Correcteur, 05.09.2026 — REMESURE du rendu ROUGE de la premiere vague.
//
//  LE RENDU DU MESUREUR (2026-09-04/09.json) est ROUGE pour une raison qui
//  n'est PAS un defaut de l'application : le sol (Elena Marin, Ionut Rusu,
//  chantier BS-KETTE-NACHT) n'avait jamais ete seme, et les deux cellules
//  portent `ecran_manquant:false`. Aucune porte, aucun ecran, aucun bouton
//  n'a manque. Le scenario n'a donc jamais atteint le calcul qu'il mesure.
//
//  CE BANC JOUE LE SCENARIO ENTIER AUX PORTES REELLES — le seul endroit ou
//  les six surfaces du bord (1) peuvent etre lues au centime sans le sol de
//  production : `lohnEinsatz`, `berechneLohnMonat`, `mitAbzuegen`,
//  `datevZeilen`, `csvMonat`, `csvDatev`, `nachweisMonat`. Il pose les
//  chiffres que la maison rend REELLEMENT, et il nomme les DEUX endroits ou
//  le cahier S09 demande autre chose que la doctrine ecrite.
//
//  ------------------------------------------------------------
//  LE TERRAIN, TEL QUE LE CAHIER L'ECRIT
//  ------------------------------------------------------------
//  Dimanche 13.09.2026, BS-KETTE-NACHT. Elena Marin (P-KETTE-WERK,
//  Werkstudent 80 h, 13,50 EUR/h, Steuerklasse 1) : Schicht 18:00-01:00,
//  soit 420 min brutes ; la Pausenregel de la maison (>= 5 h -> 30 min) en
//  retire 30 -> 390 min = 6,50 h nettes. Elle a de plus 7 Tagschichten
//  06:00-16:00 (600 brutes - 60 de pause = 540 = 9,00 h) : 63,00 h.
//  Ionut Rusu (P-KETTE-TZ80-OZ, Teilzeit 80 h OHNE Zuschlaege, 15,00 EUR/h)
//  fait exactement la meme nuit, et rien d'autre.
//  Regime d'arrondi de la maison : « Auszahlung auf ganze Euro ».
//
//  ------------------------------------------------------------
//  CE QUE LA MAISON REND — DEDUIT DES REGLAGES, JAMAIS DE L'IMPLEMENTATION
//  ------------------------------------------------------------
//  Grundlohn Elena : 69,50 h x 13,50 = 938,25 EUR   (le cahier dit pareil)
//
//  La Schicht traverse minuit. `zuschlaegeFuer` (lib/lohn.js) compte les
//  MINUTES de chaque fenetre sur la plage BRUTE, puis les ramene au NET par
//  le ratio net/brut = 390/420 = 0,9285714 — la pause de la maison est une
//  DUREE (Pausenregel), jamais une POSITION : aucun champ du modele ne dit
//  ou elle tombe (`netMinutes` = duree - `pauseMinFor(duree)`, il n'existe
//  ni `pauseVon` ni `pauseBis` dans tout src/).
//      Sonntag  18:00-24:00 = 360 min brutes -> 360 x 0,9285714 / 60 = 5,5714286 h
//                             5,5714286 x 13,50 x 50 %  = 37,6071429 -> LIGNE 37,61
//      Nacht    22:00-01:00 = 180 min brutes -> 180 x 0,9285714 / 60 = 2,7857143 h
//                             2,7857143 x 13,50 x 25 %  =  9,4017857 -> LIGNE  9,40
//      Zuschlaege = 37,61 + 9,40 ................................ =  47,01 EUR
//      BRUTTO     = 938,25 + 47,01 .............................. = 985,26 EUR
//      Auszahlung (ganze Euro) .................................. = 985,00 EUR
//      Lohnart 2001 (Rundung) = 985,00 - 985,26 ................. =  -0,26 EUR
//      SOMME DU FICHIER DATEV = 938,25 + 9,40 + 37,61 - 0,26 .... = 985,00 EUR
//  L'invariant MONEY tient : la somme du fichier remis au Steuerberater EST
//  l'euro verse. C'est exactement ce que le bord (1) du cahier exige — « six
//  surfaces disent le meme euro » — et il tient au centime.
//
//  ------------------------------------------------------------
//  LES DEUX ECARTS AVEC LE CAHIER S09 — DOCTRINE, PAS DEFAUT
//  ------------------------------------------------------------
//  (A) LE CAHIER VEUT 5,50 h DE DIMANCHE ET 3,00 h DE NUIT, en placant la
//      pause a 21:30-22:00. La maison n'a AUCUN champ de position de pause :
//      la Pausenregel (lib/lohn.js#PAUSENREGEL, reglable en Stammdaten) rend
//      une DUREE. Le prorata net/brut est la convention ecrite et pinnee
//      depuis le TEST 48 / n°230 (banc n230-der-euro-hatte-zwei-rundungen :
//      « ratio net/brut = 450/480 = 0,9375 »). Poser 5,50/3,00 exigerait un
//      champ neuf sur la Schicht et changerait l'argent de tous les mois
//      deja payes : c'est une DECISION DE FOND, elle monte a le propriétaire.
//
//  (B) LE CAHIER VEUT « Somme exacte des Zuschlaege : 47,25 EUR — et non
//      47,26 EUR (10,13 + 37,13) ». C'est le CONTRAIRE MOT POUR MOT de la
//      doctrine n°230, ecrite dans src/lib/lohn.js l.144-152 apres une
//      mesure de production du 17.08 (355,79 contre 355,78) :
//          « la ligne d'argent est la LIGNE DE LOHNART DU MOIS, et elle
//            s'arrondit UNE fois, au centime … Un total n'est JAMAIS que la
//            somme de ses lignes deja arrondies — sinon le brut verse ne
//            peut pas s'expliquer par les lignes declarees. »
//      Et le cahier se contredit lui-meme : il demande CSV
//      « 985,50;0,00;986,00;0,49 », or 985,50 + 0,49 = 985,99, pas 986,00.
//      Sa ligne 2001 a +0,49 n'est atteignable QUE si le Brutto est la somme
//      des lignes arrondies — c'est-a-dire par la doctrine qu'il refuse.
//      Aucun code n'est touche ; l'ecart part dans `offen`.
//
//  Invariants gardes ici : MONEY (l'euro verse = l'euro declare) ·
//  SINGLE_SOURCE (un fait, un arrondi) · le contrat « ohne Zuschlaege » ne
//  majore jamais (cahier §6).
// ============================================================
import { describe, it, expect } from "vitest";
import { statusWirkung, lohnVoll } from "../../../lib/lohn.js";
import { ct } from "../../statistik/logic.js";
import { nachweisMonat } from "../nachweis.js";
import { berechneLohnMonat, mitAbzuegen, datevZeilen, csvMonat, csvDatev } from "../logic.js";

const MONTAG_KW37 = new Date(2026, 8, 7);   // 07.09.2026, lundi
const MONTAG_KW38 = new Date(2026, 8, 14);  // 14.09.2026, lundi
const MONAT = "2026-09";

const SD = {
  mitarbeiter: [
    { id: "u-kette-werk", name: "P-KETTE-WERK Elena", vertrag: "werkstudent_80",
      steuerklasse: "1", personalnr: "P-KETTE-WERK" },
    { id: "u-kette-tz80oz", name: "P-KETTE-TZ80-OZ Ionut", vertrag: "teilzeit_80_oz",
      steuerklasse: "1", personalnr: "P-KETTE-TZ80-OZ" },
  ],
  loehne: { "u-kette-werk": { std: 13.5 }, "u-kette-tz80oz": { std: 15 } },
};

const ELENA = "P-KETTE-WERK Elena";
const IONUT = "P-KETTE-TZ80-OZ Ionut";

/** Une Schicht du plan, telle que `allEinsaetze` la rend au module Lohn. */
const schicht = ({ id, name, monday, tag, von, bis, net, baustelle }) => ({
  id, name, monday, tag,
  date: new Date(monday.getTime() + tag * 86400000),
  funktion: "375 HIB", von, bis, net, uhrzeit: `${von}-${bis}`,
  baustelle, wirk: statusWirkung(""),
});

// 7 Tagschichten 06:00-16:00 (540 min nettes) : Mo-Fr KW37 + Mo/Di KW38.
const TAGSCHICHTEN = [
  ...[0, 1, 2, 3, 4].map((t) => schicht({
    id: `e-tag-37-${t}`, name: ELENA, monday: MONTAG_KW37, tag: t,
    von: "06:00", bis: "16:00", net: 540, baustelle: "BS-KETTE-NORD",
  })),
  ...[0, 1].map((t) => schicht({
    id: `e-tag-38-${t}`, name: ELENA, monday: MONTAG_KW38, tag: t,
    von: "06:00", bis: "16:00", net: 540, baustelle: "BS-KETTE-NORD",
  })),
];

// La nuit du scenario : dimanche 13.09 18:00 -> lundi 01:00, 390 min nettes.
const NACHT_ELENA = schicht({
  id: "e-nacht-elena", name: ELENA, monday: MONTAG_KW37, tag: 6,
  von: "18:00", bis: "01:00", net: 390, baustelle: "BS-KETTE-NACHT",
});
const NACHT_IONUT = schicht({
  id: "e-nacht-ionut", name: IONUT, monday: MONTAG_KW37, tag: 6,
  von: "18:00", bis: "01:00", net: 390, baustelle: "BS-KETTE-NACHT",
});

const EINSAETZE = [...TAGSCHICHTEN, NACHT_ELENA, NACHT_IONUT];
const KONFIG = { rundung: "euro", nurBestaetigt: false };

const monat = () => mitAbzuegen(
  berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG, monat: MONAT }),
  new Map(),
);
const zeileVon = (res, name) => res.rows.find((A) => A.name === name);

// Les nombres du cahier ci-dessus, nommes une fois.
const GRUNDLOHN_ELENA = 938.25;
const NZ_LINIE = 9.4;
const SZ_LINIE = 37.61;
const ZUSCHLAEGE_ELENA = 47.01;
const BRUTTO_ELENA = 985.26;
const AUSZAHLUNG_ELENA = 985;
const RUNDUNG_ELENA = -0.26;
const STUNDEN_ELENA = 69.5;

describe("S09 ① — la nuit du dimanche, au centime, dans le Lohn-Monat", () => {
  it("Elena : 69,50 h · Grundlohn 938,25 € · Zuschlaege 47,01 € · Brutto 985,26 €", () => {
    const A = zeileVon(monat(), ELENA);
    expect(A).toBeTruthy();
    expect(A.count).toBe(8);
    expect(A.netMin / 60).toBeCloseTo(STUNDEN_ELENA, 6);
    expect(A.grund).toBe(GRUNDLOHN_ELENA);
    expect(A.zuschlagSum).toBe(ZUSCHLAEGE_ELENA);
    expect(A.brutto).toBe(BRUTTO_ELENA);
  });

  it("les deux lignes de Lohnart existent, chacune avec SON numero stable", () => {
    const A = zeileVon(monat(), ELENA);
    const nz = A.zuschlaege.Nachtzuschlag;
    const sz = A.zuschlaege.Sonntagszuschlag;
    expect(nz.lohnart).toBe(8100);
    expect(sz.lohnart).toBe(8101);
    // Le prorata net/brut : la pause est une DUREE, pas une position.
    expect(nz.h).toBeCloseTo(180 * (390 / 420) / 60, 6);
    expect(sz.h).toBeCloseTo(360 * (390 / 420) / 60, 6);
    expect(nz.eur).toBe(NZ_LINIE);
    expect(sz.eur).toBe(SZ_LINIE);
    // Bord (2) du cahier : la part de DIMANCHE n'est pas la Schicht entiere.
    expect(sz.h).toBeLessThan(390 / 60);
  });

  it("Auszahlung « auf ganze Euro » : 985,00 €, et la Rundung dit de combien", () => {
    const A = zeileVon(monat(), ELENA);
    expect(A.auszahlung).toBe(AUSZAHLUNG_ELENA);
    expect(A.rundung).toBe(RUNDUNG_ELENA);
    expect(A.abzuege).toBe(0);
  });
});

describe("S09 ② — le contrat « ohne Zuschlaege » : la preuve par l'absence", () => {
  it("Ionut : meme nuit, meme heures, 97,50 € et AUCUN Zuschlag", () => {
    const A = zeileVon(monat(), IONUT);
    expect(A).toBeTruthy();
    expect(A.netMin).toBe(390);
    expect(A.grund).toBe(97.5);
    expect(A.zuschlagSum).toBe(0);
    expect(Object.keys(A.zuschlaege)).toHaveLength(0);
    expect(A.brutto).toBe(97.5);
  });

  it("son DATEV ne porte ni 8100 ni 8101", () => {
    const zeilen = datevZeilen(monat(), SD).filter((z) => z.name === IONUT);
    expect(zeilen.map((z) => z.lohnart).sort()).toEqual([1000, 2001]);
    expect(zeilen.some((z) => z.lohnart === 8100 || z.lohnart === 8101)).toBe(false);
  });
});

describe("S09 ③ — bord (1) : la somme du fichier DATEV EST l'euro verse", () => {
  it("Elena : 1000 · 8100 · 8101 · 2001, et la somme vaut l'Auszahlung", () => {
    const res = monat();
    const zeilen = datevZeilen(res, SD).filter((z) => z.name === ELENA);
    const par = Object.fromEntries(zeilen.map((z) => [z.lohnart, z]));
    expect(Object.keys(par).map(Number).sort((a, b) => a - b)).toEqual([1000, 2001, 8100, 8101]);
    expect(par[1000].stunden).toBe(STUNDEN_ELENA);
    expect(par[1000].betrag).toBe(GRUNDLOHN_ELENA);
    expect(par[8100].betrag).toBe(NZ_LINIE);
    expect(par[8101].betrag).toBe(SZ_LINIE);
    expect(par[2001].betrag).toBe(RUNDUNG_ELENA);
    const summe = Math.round(zeilen.reduce((s, z) => s + z.betrag, 0) * 100) / 100;
    expect(summe).toBe(AUSZAHLUNG_ELENA);
    // Chaque ligne porte la Steuerklasse du cahier.
    for (const z of zeilen) expect(z.steuerklasse).toBe("1");
  });

  it("l'invariant MONEY tient pour CHAQUE homme du mois, pas seulement Elena", () => {
    const res = monat();
    const zeilen = datevZeilen(res, SD);
    for (const A of res.rows) {
      const summe = Math.round(zeilen.filter((z) => z.name === A.name)
        .reduce((s, z) => s + z.betrag, 0) * 100) / 100;
      expect(summe).toBe(A.auszahlung);
    }
  });

  it("le CSV du mois dit les MEMES chiffres que l'ecran, colonne par colonne", () => {
    const res = monat();
    const zeile = csvMonat(res, SD).split(/\r?\n/).find((l) => l.includes(ELENA));
    // Mitarbeiter;Steuerklasse;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;
    // AbwesenheitBezahlt;Brutto;Abzuege;Auszahlung;Rundung;…
    const c = zeile.split(";");
    expect(c[1]).toBe("1");
    expect(c[2]).toBe("8");
    expect(c[3]).toBe("69,50");
    expect(c[4]).toBe("938,25");
    expect(c[5]).toBe("47,01");
    expect(c[7]).toBe("985,26");
    expect(c[8]).toBe("0,00");
    expect(c[9]).toBe("985,00");
    expect(c[10]).toBe("-0,26");
    // La ligne se REFERME : Brutto - Abzuege + Rundung = Auszahlung.
    expect(Math.round((+c[7].replace(",", ".") - +c[8].replace(",", ".") + +c[10].replace(",", ".")) * 100) / 100).toBe(+c[9].replace(",", "."));
  });

  it("le CSV DATEV porte les quatre Lohnarten d'Elena, en allemand", () => {
    const txt = csvDatev(monat(), SD);
    expect(txt).toContain(";1000;Grundlohn;69,50;938,25;");
    expect(txt).toContain(";8100;Nachtzuschlag;2,79;9,40;");
    expect(txt).toContain(";8101;Sonntagszuschlag;5,57;37,61;");
    expect(txt).toContain(";2001;Rundung (Auszahlung);0,00;-0,26;");
  });
});

describe("S09 ④ — le Stundenzettel dit le meme euro que la porte de la paie", () => {
  it("Nachweis Elena : Grundlohn 938,25 € · NZ 9,40 € · SZ 37,61 € · 985,26 €", () => {
    const nw = nachweisMonat({ monat: MONAT, name: ELENA, sd: SD, einsaetze: EINSAETZE });
    expect(nw.lohnkosten.grundlohn.summe).toBe(GRUNDLOHN_ELENA);
    expect(nw.lohnkosten.zuschlaege.nz.summe).toBe(NZ_LINIE);
    expect(nw.lohnkosten.zuschlaege.sz.summe).toBe(SZ_LINIE);
    expect(nw.lohnkosten.zuschlaege.fz.summe).toBe(0);
    // `stdUndZulagen` = Grundlohn + Zulagen, le pendant exact du Brutto du
    // Lohn-Monat (le VMA vit a cote, il n'entre pas dans le Brutto).
    expect(nw.lohnkosten.stdUndZulagen).toBe(BRUTTO_ELENA);
    expect(nw.lohnkosten.stdUndZulagen).toBe(zeileVon(monat(), ELENA).brutto);
  });

  it("Nachweis Ionut : le contrat sans Zuschlaege n'imprime aucun euro majore", () => {
    const nw = nachweisMonat({ monat: MONAT, name: IONUT, sd: SD, einsaetze: EINSAETZE });
    expect(nw.lohnkosten.grundlohn.summe).toBe(97.5);
    expect(nw.lohnkosten.zuschlaege.nz.summe).toBe(0);
    expect(nw.lohnkosten.zuschlaege.sz.summe).toBe(0);
    // Les HEURES de nuit et de dimanche restent DOCUMENTEES sur le
    // Stundenzettel — seul l'argent ne suit pas (cahier §6).
    expect(nw.lohnkosten.zuschlaege.sz.stunden).toBeGreaterThan(0);
  });
});

describe("S09 ⑤ — ce que le cahier demande en plus, et que la doctrine refuse", () => {
  it("la pause de la maison est une DUREE, pas une position : aucun 5,50 h possible", () => {
    // Le cahier place la pause a 21:30-22:00 pour obtenir 5,50 h de dimanche
    // et 3,00 h de nuit. Le modele ne porte pas cette information : la seule
    // entree est `net`, et le prorata est la seule repartition qui n'invente
    // rien. Ce banc EPINGLE l'ecart pour que la decision de le propriétaire se voie.
    const sz = zeileVon(monat(), ELENA).zuschlaege.Sonntagszuschlag;
    expect(sz.h).not.toBeCloseTo(5.5, 2);
    expect(sz.h).toBeCloseTo(5.571428, 5);
  });

  it("le Brutto est la somme des lignes DEJA arrondies (n°230), jamais l'exact", () => {
    const A = zeileVon(monat(), ELENA);
    const exakt = 938.25 + (360 * (390 / 420) / 60) * 13.5 * 0.5
      + (180 * (390 / 420) / 60) * 13.5 * 0.25;
    // L'exact vaut 985,2589… : arrondi au total il ferait 985,26 ici aussi.
    // Ce qui est EPINGLE, c'est le CHEMIN : le Brutto se compose de lignes.
    expect(A.brutto).toBe(Math.round((A.grund + NZ_LINIE + SZ_LINIE) * 100) / 100);
    expect(Math.abs(A.brutto - exakt)).toBeLessThan(0.02);
  });
});

// ============================================================
//  S09 ⑥ — LA SIXIEME SURFACE DU BORD (1) : LA STATISTIK.
//
//  Le cahier exige que SIX surfaces disent le meme euro — ecran, PDF, Excel,
//  CSV, DATEV et STATISTIK — et sa cellule « Rentabilitaet > BS-KETTE-NACHT »
//  demande un cout « coherent au centime avec le Lohn ».
//
//  La Statistik n'agrege PAS par ligne de Lohnart : `baustellenBasis`
//  (src/modules/statistik/logic.js, l.525) fait
//      row.lohnCt += ct(lohnBy[e.id])
//  et `lohnBy[e.id]` est `lohnVoll(...).total` — l'euro EXACT d'UN Einsatz
//  (src/lib/geld.js l.331). Un chantier arrondit donc au centime SCHICHT PAR
//  SCHICHT, pendant que la paie arrondit LOHNART PAR LOHNART ET PAR MOIS.
//  Le n°230 nomme lui-meme les euros par Einsatz « des details de calcul, pas
//  des lignes d'argent » — et c'est un detail de calcul qui est arrondi ici.
//
//  Sur LA nuit de S09 les deux chemins tombent juste. Sur DEUX nuits
//  identiques, ils divergent d'un centime — et l'ecart grandit avec le nombre
//  de Schichten, parce qu'il se cumule a chaque arrondi.
//  RIEN N'EST CORRIGE ICI : choisir laquelle des deux surfaces cede est une
//  decision d'ARGENT. Le banc EPINGLE l'ecart avec ses chiffres, pour le propriétaire.
// ============================================================
describe("S09 ⑥ — Statistik contre Lohn : ou le centime se separe", () => {
  const zweiNaechte = [
    NACHT_ELENA,
    { ...NACHT_ELENA, id: "e-nacht-elena-2", monday: MONTAG_KW38, tag: 6,
      date: new Date(MONTAG_KW38.getTime() + 6 * 86400000) },
  ];

  it("sur LA nuit de S09, les deux chemins tombent au meme centime", () => {
    const res = mitAbzuegen(berechneLohnMonat({
      einsaetze: [...TAGSCHICHTEN, NACHT_ELENA], sd: SD, konfig: KONFIG, monat: MONAT,
    }), new Map());
    const lohnCt = [...TAGSCHICHTEN, NACHT_ELENA]
      .reduce((s, e) => s + ct(lohnVoll(SD, e, e.date, undefined).total), 0);
    expect(lohnCt / 100).toBe(zeileVon(res, ELENA).brutto);
  });

  it("sur DEUX nuits identiques, la Statistik dit un centime de plus que la paie", () => {
    const res = mitAbzuegen(berechneLohnMonat({
      einsaetze: zweiNaechte, sd: SD, konfig: KONFIG, monat: MONAT,
    }), new Map());
    const brutto = zeileVon(res, ELENA).brutto;
    const lohnCt = zweiNaechte.reduce((s, e) => s + ct(lohnVoll(SD, e, e.date, undefined).total), 0);
    // La paie : Grundlohn 175,50 + NZ 18,80 + SZ 75,21 = 269,51 EUR.
    expect(brutto).toBe(269.51);
    // La Statistik : 2 x ct(134,7589…) = 2 x 13476 = 26952 ct = 269,52 EUR.
    expect(lohnCt).toBe(26952);
    expect(Math.round((lohnCt / 100 - brutto) * 100) / 100).toBe(0.01);
  });
});
