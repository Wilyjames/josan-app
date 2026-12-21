// ============================================================
//  21.08.2026 · DÉFAUT n°322 — LE MÊME ÉCRAN PAYAIT L'HOMME
//                               ET NIAIT SON TRAVAIL.
//
//  ORIGINE : RETEST-QUEUE l.191 (`P1`), ouverte en clôturant la l.189. Elle
//  réclamait deux choses que le tick du n°321 avait délibérément écartées :
//  le BULLETIN DE PAIE PDF, et l'ARGENT AU CENTIME sous un nom divergent —
//  sur `T4-MA-STORNO`, le seul sujet de la campagne qui porte un taux.
//
//  ────────────────────────────────────────────────────────────
//  LE FAIT, MESURÉ EN PRODUCTION AVANT TOUT CORRECTIF
//  ────────────────────────────────────────────────────────────
//  Build `index-BjHbKn0X.js`, profil Administrator, `T4-MA-STORNO`. Une seule
//  chose changée par l'écran Stammdaten : UNE ESPACE FINALE au nom canonique
//  (`input.value` relu à 13 caractères, `PATCH app:stammdaten` [200], le nom
//  relu à 13 caractères APRÈS un rechargement complet). Le plan n'a pas bougé
//  d'un caractère. Différentiel A → B → A″, restauré dans le même tick.
//
//                                          ÉTAT A          ÉTAT B (l'espace)
//    Bulletin PDF · EINSÄTZE ............  1               1
//    Bulletin PDF · NETTO-STUNDEN .......  4,00 h          4,00 h
//    Bulletin PDF · SATZ / Brutto gesamt   22,00 € 88,00 € 22,00 € 88,00 €
//    Lohn (automatisch) · la ligne ......  88,00 €         88,00 €
//      …et ses retenues ................. −6,98 € 81,02 €  −6,98 € 81,02 €
//    Lohn-Monat legacy · la ligne .......  88,00 €         88,00 €
//    Wochen-Übersicht · Σ h .............  52:30           52:30
//    ────────────────────────────────────────────────────────────
//    Lohn-Monat ▸ WOCHEN-VERLAUF ........  3 semaines      « Keine Einsätze. »
//        17.08-23.08.26 ..................  1 · 4:00 · 88,00 €      (disparue)
//        28.12-03.01.27 ..................  2 · 15:00 · 330,00 €    (disparue)
//        15.02-21.02.27 ..................  1 · 7:30 · 165,00 €     (disparue)
//    Lohn-Monat ▸ AUGUST 2026 IM DETAIL .  Do 20.08 · 88,00 €
//                                          « In diesem Monat keine Einsätze
//                                            für T4-MA-STORNO . »
//
//  CE QUI REND CE DÉFAUT PARTICULIER : le bouton « 📄 Lohnabrechnung als PDF »
//  et les deux tableaux qui tombent SONT SUR LA MÊME PAGE, nourris par le
//  MÊME `selMa`. L'homme recevait sa fiche de paie à 88,00 € pendant que son
//  propre Verlauf, deux centimètres plus bas, affirmait qu'il n'avait jamais
//  travaillé. Or le Verlauf est très exactement ce qu'on ouvre pour VÉRIFIER
//  la fiche. Un écran qui se contredit lui-même ne se corrige pas tout seul :
//  on croit l'un des deux, et rien ne dit lequel.
//
//  CONTRÔLE INTERNE, DÉCISIF : au même instant, sous LE MÊME nom divergent,
//  `Lohn (automatisch)`, le `Lohn-Monat` « Alle Mitarbeiter » et la vue
//  trimestrielle rendent l'argent AU CENTIME. Ce n'est donc ni la paie ni le
//  plan qui cède — c'est une ligne de filtre, et une seule.
//
//  ────────────────────────────────────────────────────────────
//  LA RACINE — `legacy/App.jsx` l. 6977 (avant correctif)
//  ────────────────────────────────────────────────────────────
//      const maAll = all.filter(e => e.name === selMa);
//
//  Famille (ii), une valeur que personne ne lit : la règle d'identité EXISTE
//  (`gleicherName`, n°319 / n°320 / n°321), elle est même écrite À CINQ
//  LIGNES DE LÀ — `printLohnabrechnung` (l. 6738) la demande, et c'est
//  pourquoi le PDF est resté vert. Cette ligne-ci ne la lisait pas.
//  `maAll` nourrit `maWochen` (le WOCHEN-VERLAUF) ET `maMonat` (le détail du
//  mois) : une seule comparaison brute vidait les deux tableaux.
//
//  LA PREUVE QUE LA RÈGLE ÉTAIT DÉJÀ ÉCRITE AILLEURS : `modules/lohn/logic.js`
//  l. 347 (`maVerlauf`) et l. 439 (`maMonatDetail`) posent LA MÊME question
//  sur LA MÊME paire, et la posent par `gleicherName` depuis le n°321. Le
//  module savait ; l'écran legacy refaisait le filtre à la main.
//
//  ────────────────────────────────────────────────────────────
//  LE BALAYAGE DE FAMILLE — huit autres sites, même forme
//  ────────────────────────────────────────────────────────────
//  Motif cherché : un nom de Mitarbeiter comparé à l'octet ENTRE DEUX
//  SOURCES DIFFÉRENTES (cellule du plan ↔ Stammdaten ↔ session). Corrigés :
//
//    l. 469   accueil ....... le prénom et l'id de l'homme qui se connecte
//    l. 988   langue ........ il lisait l'app en allemand, dossier « ro »
//    l. 3682  Unterkunft .... écrivait `maId: null` — logé, rattaché à personne
//    l. 4640  startOf ....... la tournée partait de nulle part
//    l. 4896  telOf ......... le lien WhatsApp partait vide
//    l. 8512  vue MA ........ son propre dossier introuvable
//    l. 9195  Sakra ......... annoncé comme le Sakra d'un autre, son tel affiché
//    l. 9219  check-in ...... le panneau « ich bin vor Ort » ne s'ouvrait plus
//    l. 9234  darfLn ........ le Sakra PERDAIT son droit de déposer le LN
//    l. 9754  dossier ....... le cumul d'heures du Mitarbeiter
//
//  ÉCARTÉS, ET CHACUN PORTE SON MOTIF — un balayage qui corrige trop est un
//  défaut, pas un correctif :
//
//    l. 1040  la PORTE DE CONNEXION (`onMA`). Élargir la reconnaissance d'un
//             nom sur la porte d'identité est une décision de RÈGLE, pas
//             d'implémentation : elle appartient à Proprietaire. Et il n'y a rien
//             à corriger — la liste du formulaire (l. 1099) est faite des
//             noms des Stammdaten eux-mêmes, donc identiques à l'octet.
//    l. 4930/4945  `names` vient de `eins` (l. 4895), la MÊME source que le
//             `e.name` filtré. Élargir y FUSIONNERAIT deux lignes distinctes
//             et compterait deux fois les mêmes Einsätze.
//    l. 5703  `sakName` vient de `sak.name`, tiré du MÊME `team` que `e.name`.
//    l. 7130 et `lib/lohn.js` l. 125 : ce sont des noms de RÈGLES de Zuschlag,
//             pas des hommes.
//    l. 3455/4065 : des noms de POSTES de coûts.
//    `UnbestaetigtBoard.jsx` l. 203 : `erfassenFuer` est posé depuis la ligne
//             cliquée elle-même.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { allEinsaetze, weekEinsaetze, emptyBlock } from "../woche.js";
import { gleicherName } from "../format.js";
import { lohnVoll, maByName } from "../lohn.js";
// Les VRAIS modules voisins — étage KETTE. Aucun n'est simulé.
import { berechneLohnMonat, maVerlauf, maMonatDetail } from "../../modules/lohn/logic.js";

// ------------------------------------------------------------
//  LE SUJET, TEL QU'IL EST EN PRODUCTION
// ------------------------------------------------------------
const ZELLE = "T4-MA-STORNO";     // ce qui est écrit dans la cellule du plan
const KANON = "T4-MA-STORNO ";    // ce que portent les Stammdaten — UNE espace
const DO = 3;                                       // jeudi 20.08.2026
const MONTAG = new Date(2026, 7, 17);               // KW 34 · 17.08.2026
const MONAT = "2026-08";

// Le taux réel du sujet, relu à l'écran : colonne SATZ = 22,00 €.
const SD = {
  mitarbeiter: [
    { id: "t4stor", name: KANON, vertrag: "vollzeit_168" },
    { id: "qj97n7h", name: "T14-MA-C", vertrag: "vollzeit_168" },
  ],
  loehne: { t4stor: { std: 22 } },
};

const mkPers = (name, tage) => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  tage.forEach((d) => { perDay[d] = { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" }; });
  return { perDay };
};

/** KW 34 telle qu'elle est au plan : UNE journée 09:00-13:00 sous le nom de
 *  la CELLULE — `1 Einsatz · 4:00 netto` relevé à l'écran (moins de 6 h,
 *  donc aucune pause légale à retrancher : ArbZG §4). */
function mkWoche(zellName = ZELLE) {
  const b = emptyBlock();
  b.titles[DO] = "P-TEST17-STORNO";
  b.days[DO] = { ...b.days[DO], uhrzeit: "09:00-13:00", kunde: "DB Netz", status: "Erfolgreich" };
  b.pers = [mkPers(zellName, [DO])];
  return { tag: "17.08-23.08.26", monday: MONTAG.toISOString(), blocks: [b] };
}
const mkData = (zellName = ZELLE) => ({ weeks: [mkWoche(zellName)], stammdaten: SD });

/** Les Einsätze du mois, tels que les écrans de paie les reçoivent. */
const einsaetzeMitDatum = (zellName = ZELLE) =>
  allEinsaetze(mkData(zellName)).map((e) => {
    const d = new Date(MONTAG.getTime() + e.tag * 86400000);
    return { ...e, date: d };
  });

// L'ANCIENNE façon de filtrer, reproduite ICI et NULLE PART AILLEURS : c'est
// le rouge-avant. Le banc exige qu'elle ÉCHOUE là où la neuve réussit — sans
// cela il ne prouverait rien du correctif.
const altFilter = (liste, nom) => liste.filter((e) => e.name === nom);

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

// ============================================================
//  ÉTAGE UNIT
// ============================================================
describe("n°322 · UNIT ① — le défaut, reproduit puis éteint", () => {
  it("LE ROUGE-AVANT : à l'octet près, l'homme n'a AUCUN Einsatz", () => {
    const E = einsaetzeMitDatum();
    expect(E, "le plan porte bien une journée").toHaveLength(1);
    expect(E[0].name, "…sous le nom de la CELLULE").toBe(ZELLE);
    expect(altFilter(E, KANON), "« Keine Einsätze. » — le tableau vidé à l'écran")
      .toHaveLength(0);
  });

  it("LE CORRECTIF : la même liste, la même question posée par `gleicherName`", () => {
    const E = einsaetzeMitDatum();
    expect(E.filter((e) => gleicherName(e.name, KANON)), "l'homme retrouve sa journée")
      .toHaveLength(1);
  });

  it("le contrôle interne : l'homme dont le nom n'a PAS bougé n'est pas ramassé au passage", () => {
    const E = einsaetzeMitDatum();
    expect(E.filter((e) => gleicherName(e.name, "T14-MA-C")),
      "un élargissement n'est pas une confusion").toHaveLength(0);
  });
});

describe("n°322 · UNIT ② — la règle EXISTAIT, dans le module, à côté", () => {
  it("`maVerlauf` (modules/lohn) répond sous le nom des Stammdaten", () => {
    const v = maVerlauf({ einsaetze: einsaetzeMitDatum(), sd: SD, konfig: {},
      name: KANON, periode: "monat" });
    expect(v.rows.reduce((s, g) => s + g.n, 0),
      "le module savait déjà — l'écran legacy ne l'appelait pas").toBe(1);
  });

  it("`maMonatDetail` (modules/lohn) aussi — et il rend l'euro mesuré à l'écran", () => {
    const rows = maMonatDetail({ einsaetze: einsaetzeMitDatum(), sd: SD, konfig: {},
      name: KANON, monat: MONAT });
    expect(rows, "Do 20.08.26 · P-TEST17-STORNO").toHaveLength(1);
    expect(rows[0].L.grund, "GRUNDLOHN 88,00 € — la case relue à l'écran").toBe(88);
  });
});

describe("n°322 · UNIT ③ — l'écran legacy pose désormais la même question", () => {
  it("`maAll` demande `gleicherName`, et la forme brute a disparu de cette ligne", () => {
    expect(APP, "la ligne 6977 corrigée")
      .toMatch(/const maAll=(useMemo\(\(\)=>)?all\.filter\(e=>(selFiche3\?einsatzGehoert\(e,\{sd,name:selMa,maId:selFiche3\.id\}\):)?gleicherName\(e\.name,selMa\)\)/);   // R3.4 Lohn-Perf : tenu par useMemo, même filtre   // 10.12 : bd391de374 (app:fix_tranche3_1208 B2) — AN l'homonyme se départage par maId (einsatzGehoert, qui retombe sur gleicherName) ; AUS selFiche3=null = gleicherName
    expect(APP, "…et son ancienne forme n'existe plus nulle part")
      .not.toMatch(/all\.filter\(e=>e\.name===selMa\)/);
  });

  it("les huit sites du balayage ne comparent plus un homme à l'octet", () => {
    const disparus = [
      /find\(x=>x\.name===session\.name\)/,          // l. 469
      /mitarbeiter\.find\(m=>m\.name===session\.name\)/, // l. 988
      /find\(x=>x\.name===nmw\)/,                    // l. 3682
      /mitarbeiter\.find\(m=>m\.name===n\)\?\.start/, // l. 4640
      /mitarbeiter\.find\(m=>m\.name===n\)\?\.tel/,   // l. 4896
      /const me=data\.stammdaten\.mitarbeiter\.find\(m=>m\.name===name\)/, // l. 8512
      /sak\.name===name/,                            // l. 9195 / 9219 / 9234
      /filter\(e=>e\.name===me\.name/,               // l. 9754
    ];
    for (const rx of disparus) expect(APP, `forme brute encore présente : ${rx}`).not.toMatch(rx);
  });

  it("LA LIMITE, ASSERTÉE : la porte de connexion N'A PAS été élargie", () => {
    // Élargir l'identité sur la porte d'entrée est une décision de RÈGLE.
    // Elle appartient à Proprietaire ; le banc la GÈLE pour qu'un balayage futur
    // ne la franchisse pas par distraction.
    // 27.10.2026 (R3.2) : plus étroite encore — la porte PIN est éteinte, `onMA` n'ouvre rien.
    expect(APP, "`onMA` n'ouvre aucune fiche").toMatch(/      onMA=\{\(\)=>\{\n[^\n]*\n        return false;/);
    expect(APP).not.toMatch(/onMA=\{\(name,pin\)=>/);
  });

  it("SONDE PERMANENTE — aucune comparaison brute de nom ne rentre sans son motif", () => {
    // Le tick du n°321 s'est terminé sur cette phrase : « chercher les
    // `find(m => m.name === …)` locaux devient une sonde permanente ». La
    // voici. Trois défauts de suite (n°319, n°321, n°322) sont nés d'un nom
    // comparé à l'octet ; le quatrième ne naîtra pas en silence.
    //
    // Toute occurrence de `.name===` dans App.jsx doit figurer ci-dessous
    // AVEC SON MOTIF. Une nouvelle fait ÉCHOUER ce banc : c'est voulu — elle
    // demande une décision, pas une distraction.
    const AUTORISEES = [
      // — la porte d'identité : élargir est une décision de RÈGLE (Proprietaire).
      "x.name===name",
      // — listes bâties sur LEUR PROPRE source : élargir fusionnerait des lignes.
      "e.name===cur", "e.name===n", "e.name===sakName",
      // — W5 (clause 241, 30.09) : la personne EFFECTIVE d'une autre ligne du
      //   même Kasten, comparée au nom retiré ; l'id est comparé juste à côté
      //   (`clean(eff.maId)===id`), le nom n'est que le repli des lignes sans id.
      "eff.name===n",
      // — ce ne sont pas des hommes : des règles de Zuschlag, des postes de coûts.
      "x.name===KOSTEN_LABEL[KOSTEN_ART.KRAFTSTOFF]", "x.name===z",
    ];
    const trouvees = [...APP.matchAll(/[A-Za-z_$][\w.$[\]]*\.name===[A-Za-z_$][\w.$[\]]*/g)]
      .map((m) => m[0]);
    const inconnues = [...new Set(trouvees)].filter((f) => !AUTORISEES.includes(f));
    expect(inconnues,
      "comparaison de nom à l'octet non motivée — nommer le motif ou passer par `gleicherName`/`maByName`")
      .toEqual([]);
  });

  // ============================================================
  //  07.10.2026 — LA LIMITE A CHANGÉ DE CAMP, ET VOICI POURQUOI.
  //
  //  Ce contrôle gardait `e.name===cur` dans le compteur WhatsApp, au motif
  //  qu'élargir fusionnerait deux lignes distinctes. Le 07.10, la fenêtre qui
  //  tient cet écran a mesuré le défaut INVERSE, et elle l'a mesuré à l'écran :
  //  le compteur et le juge de la pastille ne lisaient pas la même population,
  //  l'un à l'octet et l'autre par `gleicherName`. WhatsApp disait cinq hommes
  //  « offen », le board quatre. Un seul nombre doit circuler.
  //
  //  LA GARDE QUI REMPLACE L'ANCIENNE EST PLUS FORTE : on n'exige plus une
  //  forme de comparaison, on exige que le COMPTEUR et le JUGE emploient la
  //  MÊME. Deux comparaisons différentes sur la même population, c'est
  //  exactement le défaut qui a été payé ; une seule, quelle qu'elle soit,
  //  ne peut pas produire deux chiffres.
  // ============================================================
  it("LA LIMITE, ASSERTÉE : le compteur et le juge lisent la MÊME population", () => {
    expect(APP, "le compteur WhatsApp passe par gleicherName")
      .toMatch(/const curCount=eins\.filter\(e=>gleicherName\(e\.name,cur\)&&findetStatt\(e\)\)\.length;/);
    expect(APP, "et le juge de l'état aussi, sur la même source")
      .toMatch(/eins\.filter\(e=>gleicherName\(e\.name,n\)\)/);
  });
});

// ============================================================
//  ÉTAGE KETTE — les VRAIS modules voisins, dans les DEUX sens
// ============================================================
describe("n°322 · KETTE ④ — AMONT : la cellule du plan atteint le module Lohn", () => {
  it("`lib/woche#weekEinsaetze` → `modules/lohn#maVerlauf` : la semaine mesurée revient", () => {
    // AMONT réel : la semaine, lue par la vraie `weekEinsaetze` de lib/woche.
    const E = weekEinsaetze(mkWoche());
    expect(E.map((e) => e.name), "le plan porte le nom de la CELLULE").toEqual([ZELLE]);

    // AVAL réel : l'écran par Mitarbeiter du module Lohn, interrogé sous le
    // nom des STAMMDATEN — l'appariement exact qui a cédé en production.
    const v = maVerlauf({ einsaetze: einsaetzeMitDatum(), sd: SD, konfig: {},
      name: KANON, periode: "woche" });
    expect(v.rows, "une semaine au WOCHEN-VERLAUF, pas « Keine Einsätze. »").toHaveLength(1);
    expect(v.rows[0].n, "1 Einsatz — la colonne EINSÄTZE relue à l'écran").toBe(1);
    expect(v.rows[0].netMin, "4:00 — la colonne NETTO H relue à l'écran").toBe(240);
    expect(v.rows[0].brutto, "88,00 € — la colonne BRUTTO € relue à l'écran").toBe(88);
  });

  it("`lib/lohn#maByName` reconnaît l'homme que la cellule nomme — le pont d'identité", () => {
    const E = einsaetzeMitDatum();
    const m = maByName(SD, E[0].name);
    expect(m && m.id, "sans lui, `rateFor` rend 0 et 88,00 € deviennent 0,00 €").toBe("t4stor");
  });
});

describe("n°322 · KETTE ⑤ — AVAL : les trois surfaces disent LE MÊME euro", () => {
  it("bulletin PDF (lib/lohn) · Lohn-Monat (modules/lohn) · Verlauf (modules/lohn) — 88,00 €", () => {
    const E = einsaetzeMitDatum();

    // ① Le chemin du BULLETIN : `printLohnabrechnung` filtre par `gleicherName`
    //    puis totalise par `lohnVoll` — vert en production, on le fige.
    const duBulletin = E.filter((e) => gleicherName(e.name, KANON))
      .reduce((s, e) => s + lohnVoll(SD, e, e.date).grund, 0);

    // ② Le chemin du TABLEAU « Alle Mitarbeiter » — vert en production.
    const res = berechneLohnMonat({ einsaetze: E, sd: SD, konfig: {}, monat: MONAT });
    const duTableau = res.rows.reduce((s, r) => s + r.grund, 0);

    // ③ Le chemin du VERLAUF — ROUGE en production, celui que ce défaut nomme.
    const v = maVerlauf({ einsaetze: E, sd: SD, konfig: {}, name: KANON, periode: "monat" });
    const duVerlauf = v.rows.reduce((s, g) => s + g.grund, 0);

    expect(duBulletin, "le bulletin remis au salarié").toBe(88);
    expect(duTableau, "…et le tableau qui le paie").toBe(88);
    expect(duVerlauf, "…et le Verlauf qu'il ouvre pour VÉRIFIER sa fiche").toBe(88);
    expect(new Set([duBulletin, duTableau, duVerlauf]).size,
      "un écran qui se contredit lui-même ne se corrige pas tout seul").toBe(1);
  });

  it("MONEY — l'euro ne dépend pas d'une espace : le nom canonique donne le même centime", () => {
    const E = einsaetzeMitDatum();
    const avecEspace = maVerlauf({ einsaetze: E, sd: SD, konfig: {}, name: KANON, periode: "monat" });
    const sansEspace = maVerlauf({ einsaetze: E, sd: SD, konfig: {}, name: ZELLE, periode: "monat" });
    expect(avecEspace.rows.reduce((s, g) => s + g.brutto, 0)).toBe(88);
    expect(sansEspace.rows.reduce((s, g) => s + g.brutto, 0)).toBe(88);
  });

  it("le détail du mois traverse aussi — la ligne du PDF et celle de l'écran sont la même", () => {
    const E = einsaetzeMitDatum();
    const detail = maMonatDetail({ einsaetze: E, sd: SD, konfig: {}, name: KANON, monat: MONAT });
    const duBulletin = E.filter((e) => gleicherName(e.name, KANON)).map((e) => lohnVoll(SD, e, e.date));
    expect(detail).toHaveLength(duBulletin.length);
    expect(detail[0].L.netMin / 60, "4,00 h des deux côtés").toBe(duBulletin[0].net / 60);
    expect(detail[0].L.grund, "88,00 € des deux côtés").toBe(duBulletin[0].grund);
  });
});
