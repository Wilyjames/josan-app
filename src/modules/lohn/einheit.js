// ============================================================
//  30.09.2026 · PHASE E, MISSION E2 (update 10 du concept, Wortlaut 219)
//  LOHN, UNE SEULE VÉRITÉ SALARIALE : UN AGRÉGATEUR, QUATRE ENTRÉES.
//
//  CE QUE LE CONCEPT DEMANDE, mot pour mot : « Un seul moteur existe
//  (`lohnVoll`) ; `berechneLohnMonat` devient l'unique agrégateur et
//  `LohnMonatView` le lit. Les quatre entrées restent (n°60) avec des
//  responsabilités exclusives affichées. […] Une Schicht, une personne, un
//  mois donnent les mêmes heures et euros dans Lohn, Lohn-Monat, Nachweis,
//  AZK et export. […] Une divergence apparaît comme écart à résoudre. »
//
//  CE QUI EST MESURÉ, AVANT D'ÉCRIRE (30.09, lecture de la source) :
//
//   ① LE MOTEUR PAR EINSATZ EST BIEN UNIQUE. `lohnVoll` (lib/lohn.js:603) est
//     appelé par `lohnEinsatz` (le module), par le Nachweis, par la Statistik
//     et par le bandeau du plan. Sur ce point le concept décrit l'état.
//
//   ② L'AGRÉGATEUR DU MOIS, LUI, EXISTE EN DEUX EXEMPLAIRES.
//     · `berechneLohnMonat` (modules/lohn/logic.js:255), lu par le module
//       Lohn (onglet Lohn-Monat), par les Abzüge, par la Dokumentation ;
//     · le `rows` de `LohnMonatView` (legacy/App.jsx:11683 à 11742), qui
//       rappelle `lohnVoll` par Einsatz, refait sa carte, refait ses
//       Zuschläge par Lohnart, refait son arrondi, puis alimente SES PROPRES
//       `csv` et `datev`.
//
//   ③ CE QUE LE SECOND NE SAIT PAS, ET C'EST DE L'ARGENT. Champ par champ,
//     comparé à ce que le premier rend :
//       · `vma` / `vmaTage` / `vmaLohnart` — la ligne du
//         Verpflegungsmehraufwand (BEFUND LNS-005, régime « auszahlung »,
//         Lohnart 1005). Le module la calcule et l'exporte ; l'entrée
//         « Lohn-Monat » du menu ne la connaît pas. Sur un mois où le régime
//         est ouvert, les deux écrans du MÊME mois ne versent pas la même
//         somme, et le second fichier DATEV n'a pas la ligne ;
//       · `bruttoGerundet` — l'arrondi de Brutto réglé aux Konditionen
//         (`LOHN_KONFIG_DEF.rundung`, « none | cent | euro »). Le legacy ne
//         lit pas ce réglage ;
//       · `maId` — le legacy en fabrique un de repli à partir de la CLÉ
//         (`abM[id]`), le module tient l'identifiant des Stammdaten même
//         pour un homme parti (S15, `lohnStamm`) ;
//       · `ausfallMin`, `istCount`, `einsatzStd`, `katTage` — quatre faits
//         que le module tient et que le second n'a jamais eus.
//
//  CE QUE CE FICHIER POSE. Pas un second agrégateur : un ADAPTATEUR. Il
//  appelle `berechneLohnMonat` et rend sa sortie DANS LA FORME que les
//  entrées legacy lisent déjà (`nom`, `net`, `zu`, `noRate`, carte indexée
//  par `namensSchluessel`), en y ajoutant les champs qui manquaient. Une
//  vue qui le lit ne change pas d'un mot son rendu, et gagne le VMA, le
//  réglage d'arrondi et l'identifiant. Les anciens liens, noms, droits et
//  exports sont préservés, comme le concept l'exige.
//
//  ET LA DIVERGENCE NE SE MASQUE PAS. `lohnDivergenz` compare des mesures
//  venues de plusieurs surfaces et NOMME l'écart au lieu de le recalculer :
//  « Une divergence de chiffres doit apparaître comme écart à résoudre, non
//  être masquée par une somme recalculée » (Proprietaire, update 10). Elle
//  distingue une mesure ABSENTE (`null`, « nicht gemessen ») d'une mesure à
//  zéro : les deux ne se racontent pas pareil.
//
//  Invariants : MONEY, SINGLE_SOURCE.
//  Gardes : src/modules/lohn/__tests__/e2-ein-aggregator-vier-eingaenge.test.js
//           src/modules/lohn/__tests__/e2-kette-eine-schicht-ein-mensch.test.js
// ============================================================
import { namensSchluessel } from "../../lib/format.js";
import { geldLinie } from "../../lib/lohn.js";
import { berechneLohnMonat } from "./logic.js"; import { lohnKarteSchluessel } from "./lohnGruppeMaId.js";

/** LES QUATRE ENTRÉES, ET CE QUE CHACUNE FAIT SEULE (n°60, update 10).
 *  « Les quatre entrées restent avec des responsabilités exclusives
 *  affichées. » Cette table EST ce qui s'affiche : l'écran la lit, le rapport
 *  la cite, et le banc vérifie qu'aucune responsabilité n'apparaît deux fois.
 *  `view` est la clé du menu VERWALTUNG de `legacy/App.jsx:2519`. */
export const LOHN_EINGAENGE = Object.freeze([
  Object.freeze({
    view: "lohnauto", titel: "Lohn (automatisch)",
    zustaendig: ["Berechnung", "Kontrollen", "Erlaubte Korrekturen", "Abschluss", "Export"],
    quelle: "berechneLohnMonat",
  }),
  Object.freeze({
    view: "lohn", titel: "Lohnabrechnungen",
    zustaendig: ["Lohnzettel", "Zugang für Mitarbeiter"],
    quelle: "state:lohn",
  }),
  Object.freeze({
    view: "loehne", titel: "Stundenlöhne",
    zustaendig: ["Sätze und Regeln mit Gültig-ab"],
    quelle: "konditionen",
  }),
  Object.freeze({
    view: "lohnmonat", titel: "Lohn-Monat",
    zustaendig: ["Unteransicht derselben Berechnung"],
    quelle: "berechneLohnMonat",
  }),
]);

/** Une responsabilité n'appartient qu'à UNE entrée. Rend les doublons, pour
 *  que le banc n'ait pas à réécrire la table pour la juger. */
export function doppelteZustaendigkeiten(eingaenge = LOHN_EINGAENGE) {
  const gesehen = new Map();
  const doppelt = [];
  for (const e of eingaenge) {
    for (const z of e.zustaendig || []) {
      if (gesehen.has(z)) doppelt.push({ zustaendig: z, views: [gesehen.get(z), e.view] });
      else gesehen.set(z, e.view);
    }
  }
  return doppelt;
}

/** LA LIGNE D'UN EINSATZ, NOMMÉE DES DEUX FAÇONS QUE LA MAISON EMPLOIE.
 *  `lohnVoll` appelle `zu` ce que `lohnEinsatz` appelle `zuschlaege`, et
 *  `net` ce qu'il appelle `netMin` : `einsatzAnzeigeTotal` (lib/lohn.js:519)
 *  accepte déjà les deux plutôt que d'écrire la règle deux fois. On tient la
 *  même ligne ici, pour qu'une vue legacy qui lit `r.L.zu.sum` et une vue du
 *  module qui lit `r.L.zuschlaege.sum` regardent LE MÊME OBJET.
 *  Ce n'est pas un `x || {}` : les deux noms désignent un champ qui existe. */
function beideNamen(L) {
  if (!L) return L;
  const zu = L.zu != null ? L.zu : L.zuschlaege;
  const net = L.net != null ? L.net : L.netMin;
  return { ...L, zu, zuschlaege: zu, net, netMin: net };
}

/** LA CARTE DU MOIS, INDEXÉE PAR LA CLÉ DU NOM (n°321), dans la forme que
 *  les entrées legacy lisent. Tirée du SEUL agrégateur : pas un calcul, une
 *  traduction.
 *
 *  Les deux graphies de chaque champ voyagent ensemble — `net` et `netMin`,
 *  `zu` et `zuschlagSum`, `nom` et `name`, `noRate` et `ohneSatz` — pour
 *  qu'aucun lecteur, d'un côté ou de l'autre, n'ait à choisir sa graphie. */
export function lohnMonatKarte(res, sd = null) {   // lohn:gruppe_maid_1122 : `sd` — AN, la clé d'un homonyme est son maId (lohnGruppeMaId.js#lohnKarteSchluessel) ; AUS : la clé du nom
  const karte = {};
  for (const A of (res && res.rows) ? res.rows : []) {
    karte[lohnKarteSchluessel(sd, A)] = {
      nom: A.name, name: A.name, maId: A.maId,
      count: A.count,
      net: A.netMin, netMin: A.netMin, einsatzStd: A.einsatzStd,
      grund: A.grund,
      zu: A.zuschlagSum, zuschlagSum: A.zuschlagSum,
      brutto: A.brutto, bruttoGerundet: A.bruttoGerundet,
      noRate: A.ohneSatz, ohneSatz: A.ohneSatz,
      zuschlaege: A.zuschlaege,
      katStunden: A.katStunden, katBetrag: A.katBetrag, katJe: A.katJe, katTage: A.katTage,
      ausfallMin: A.ausfallMin, istCount: A.istCount,
      vmaTage: A.vmaTage, vma: A.vma, vmaLohnart: A.vmaLohnart,
      // 22.10, ordre de Proprietaire (15 h 05) : le plancher de 8 h — la ligne
      // voyage avec son compte de jours et ses minutes (champ absent quand la
      // règle n'a rien aplani : les sorties d'hier restent à l'octet près).
      ...(A.mindest != null ? { mindest: A.mindest, mindestTage: A.mindestTage, mindestMin: A.mindestMin, mindestLohnart: A.mindestLohnart } : {}),
      // 01.10.2026 · décision 40 : les journées payées par un Nachtrag posé
      // après la clôture — l'écran LOHN-GRUNDLAGE et son fichier les lisent ici.
      ...(+A.azkAuszahlung ? { azkAuszahlung: A.azkAuszahlung } : {}), ...(+A.ausgleich ? { ausgleich: A.ausgleich } : {}),   // A5 (23.12) : comptés dans le Brutto, ils voyagent avec lui
      nachtraege: +A.nachtraege || 0,
      rows: (A.rows || []).map((r) => ({ ...r, L: beideNamen(r.L) })),
    };
  }
  return karte;
}

/** LE TOTAL DU MOIS dans la forme que la barre legacy affiche
 *  (`{net, grund, zu, brutto, count}`), pris sur `res.summe` — jamais
 *  recalculé à côté. `vma` et `vmaTage` viennent avec : un total qui tait une
 *  ligne d'argent n'est pas un total. */
export function lohnMonatSumme(res) {
  const s = (res && res.summe) ? res.summe : null;
  if (!s) return { net: 0, grund: 0, zu: 0, brutto: 0, count: 0, vma: 0, vmaTage: 0, gemessen: false };
  return {
    net: s.netMin, netMin: s.netMin, grund: s.grund,
    zu: s.zuschlagSum, zuschlagSum: s.zuschlagSum,
    brutto: s.brutto, bruttoGerundet: s.bruttoGerundet, count: s.count,
    katStunden: s.katStunden, katBetrag: s.katBetrag,
    vma: s.vma, vmaTage: s.vmaTage, mitarbeiter: s.mitarbeiter, gemessen: true,
    // 22.10 : le plancher de 8 h — un total qui tait une ligne d'argent
    // n'est pas un total (même règle que le VMA au-dessus).
    ...(s.mindest != null ? { mindest: s.mindest, mindestTage: s.mindestTage } : {}),
  };
}

/** L'APPEL UNIQUE : l'agrégateur, sa carte et son total, d'un seul geste.
 *  C'est la fonction que les quatre entrées appellent — celle qui remplace
 *  le `rows` de `LohnMonatView` (App.jsx:11683 à 11742) et son `tot`
 *  (App.jsx:11743). Les arguments sont MOT POUR MOT ceux de
 *  `berechneLohnMonat` : on n'invente pas une seconde signature. */
export function lohnMonatEinheitlich(args = {}) {
  const res = berechneLohnMonat(args);
  return { res, karte: lohnMonatKarte(res, args.sd), tot: lohnMonatSumme(res) };
}

/** UN ÉCART, NOMMÉ.
 *
 *  `messungen` = `[{ quelle, wert }]`. `wert === null` veut dire « nicht
 *  gemessen » : cette surface n'a pas rendu de chiffre, ce qui n'est pas la
 *  même chose que zéro, et le dire est tout l'objet de cette fonction.
 *
 *  Rend `{ stand, spanne, werte, fehlend }` :
 *   · `stand` = "einig" (tout le monde dit le même euro), "abweichung" (au
 *     moins deux chiffres diffèrent), "unvollstaendig" (au moins une surface
 *     n'a rien rendu, et les autres s'accordent), "nicht gemessen" (aucune) ;
 *   · `spanne` = l'écart maximal en euros, `null` si rien à comparer.
 *
 *  La comparaison se fait au CENTIME, par `geldLinie` : c'est l'unique
 *  arrondi d'argent de la maison (n°230), et comparer plus fin ferait crier
 *  une différence que personne ne peut voir ni verser. */
export function lohnDivergenz(messungen = []) {
  const alle = Array.isArray(messungen) ? messungen : [];
  const fehlend = alle.filter((m) => !m || m.wert == null).map((m) => (m && m.quelle) || "unbekannt");
  const werte = alle.filter((m) => m && m.wert != null)
    .map((m) => ({ quelle: m.quelle, wert: geldLinie(m.wert) }));
  if (!werte.length) return { stand: "nicht gemessen", spanne: null, werte: [], fehlend };
  const zahlen = werte.map((w) => w.wert);
  const spanne = geldLinie(Math.max(...zahlen) - Math.min(...zahlen));
  if (spanne > 0) return { stand: "abweichung", spanne, werte, fehlend };
  return { stand: fehlend.length ? "unvollstaendig" : "einig", spanne: 0, werte, fehlend };
}
