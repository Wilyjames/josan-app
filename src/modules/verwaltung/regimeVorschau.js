// ============================================================
//  G5 · COMPTER AVANT DE FERMER — LA PRÉVISUALISATION DU RÉGIME DE BLOCAGE
//  (01.10.2026, mission G5, réforme R5 du concept DB, point V4 de la
//  déclaration du 13.10).
//
//  CE QUI ÉTAIT MESURÉ. La bascule du régime vit dans les Stammdaten. La
//  question posée AVANT le changement avertit en toutes lettres que le régime
//  strict « sperrt sofort alle Mitarbeiter mit unvollständiger Akte ». Elle ne
//  dit pas COMBIEN. Le compte n'arrive qu'APRÈS, par le message qui annonce
//  le nombre de personnes nouvellement bloquées (`dokumentRegelSetzen`,
//  `neuGesperrt`).
//
//  C'est la faute que cette maison a fermée partout ailleurs : compter les
//  portes d'abord, et ne jamais demander une confirmation sans dire ce qu'elle
//  coûte. Et le coût est réel : la bascule peut rendre tout un effectif non
//  planifiable en un clic, un dimanche soir, devant une semaine déjà planifiée.
//
//  CE FICHIER N'INVENTE AUCUN CALCUL. `maPlanbar` prend déjà les réglages en
//  paramètre, et `nichtPlanbar` les lui passe : il suffit d'appeler la même
//  fonction avec le régime qu'on n'a PAS encore activé. La prévision est donc
//  le MIROIR EXACT de ce que la bascule rapportera ensuite, et c'est un banc
//  qui le prouve en comparant les deux. Une prévision qui divergerait de son
//  geste serait pire que pas de prévision : elle ferait confiance à un chiffre
//  faux.
//
//  DEUX RÈGLES DE LA MAISON Y SONT TENUES.
//   ① UN MAGASIN QU'ON N'A PAS LU N'EST PAS UNE MAISON EN RÈGLE. Sans effectif
//     ou sans catalogue de types, « personne ne serait bloqué » ne distingue
//     pas une maison propre d'une lecture manquée. La prévision rend alors
//     `gemessen: false` et `anzahl: null`, jamais zéro. C'est la même garde
//     que `dokumentRegelSetzen` s'impose à lui-même pour ne pas effacer les
//     cloches des autres, et la même clause que `NICHT_GEMESSEN` de la file.
//   ② LA PRÉVISION NE DÉCIDE RIEN. Elle ne change aucun réglage, n'écrit rien,
//     ne sonne chez personne. La mise en service du régime strict est une
//     décision d'exploitation qui appartient à le propriétaire et attend que le
//     registre des qualifications soit saisi.
// ============================================================
import { NICHT_GEMESSEN } from "../../lib/entscheidungen.js";
import { dokumentRegel, DOKUMENT_REGELN, nichtPlanbar, funktionenVon, maPlanbar } from "./logic.js";

/** Pourquoi une prévision n'a pas pu être mesurée. Textes d'écran allemands,
 *  traduits à la lecture (règle des six langues). */
export const VORSCHAU_UNGEMESSEN = Object.freeze({
  kein_personal: "Kein Personalbestand gelesen: die Vorschau kann nichts zählen.",
  kein_katalog: "Kein Dokumenttyp-Katalog gelesen: ohne ihn sperrt keine Regel jemanden.",
  regel_unbekannt: "Unbekannte Sperrregel: die Vorschau rechnet nur die bekannten Regime.",
});

/** La phrase de la prévision quand elle n'a rien pu mesurer. Le mot est celui
 *  de la file de décision, et pas un synonyme : un même état, un même mot. */
export const VORSCHAU_NICHT_GEMESSEN = NICHT_GEMESSEN;

/** Un identifiant lisible, ou "" — `null` et `undefined` ne deviennent jamais
 *  la chaîne "null" par interpolation. */
const id = (x) => (x == null ? "" : String(x));

/**
 *  CE QUE LE RÉGIME DEMANDÉ PRODUIRAIT, sans rien changer.
 *
 *  `regime` : la valeur de `DOKUMENT_REGELN` qu'on envisage d'activer.
 *  `einstellungen` : les Stammdaten tels qu'ils sont AUJOURD'HUI (la fonction
 *  en lit le régime courant elle-même, elle ne le demande pas deux fois).
 *
 *  Rend `{ gemessen, grund, regimeVon, regimeNach, geaendert, neuGesperrt,
 *  neuFrei, schonGesperrt, anzahlNeuGesperrt, anzahlNeuFrei }`.
 *
 *  Les deux sens comptent. Durcir rend des gens nouvellement bloqués ;
 *  assouplir en libère. Une prévision qui ne regarderait qu'un sens
 *  laisserait l'autre bascule sans chiffre, et c'est la même question.
 */
export function regimeVorschau({
  mitarbeiter = null, maDokumente = null, dokumentTypen = null, maFunktionen = null,
  einstellungen = null, regime = null, jetzt = new Date(),
} = {}) {
  const regimeVon = dokumentRegel(einstellungen);
  const regimeNach = String(regime || "");
  const leer = (grund) => Object.freeze({
    gemessen: false, grund, regimeVon, regimeNach,
    geaendert: regimeNach !== regimeVon,
    neuGesperrt: null, neuFrei: null, schonGesperrt: null,
    anzahlNeuGesperrt: null, anzahlNeuFrei: null,
  });

  if (!DOKUMENT_REGELN.includes(regimeNach)) return leer(VORSCHAU_UNGEMESSEN.regel_unbekannt);
  // ① Un magasin non lu ne vaut pas une maison en règle. La même paire de
  // conditions que `dokumentRegelSetzen` s'impose, et pour la même raison.
  const leute = Array.isArray(mitarbeiter) ? mitarbeiter : [];
  const typen = Array.isArray(dokumentTypen) ? dokumentTypen : [];
  if (!leute.length) return leer(VORSCHAU_UNGEMESSEN.kein_personal);
  if (!typen.length) return leer(VORSCHAU_UNGEMESSEN.kein_katalog);

  // Le MÊME appel que la bascule, avec les deux jeux de réglages. L'ordre est
  // celui de `dokumentRegelSetzen` : d'abord l'ancien, puis le nouveau.
  const sdNach = { ...(einstellungen && typeof einstellungen === "object" ? einstellungen : {}),
    dokumentRegel: regimeNach };
  const vorListe = nichtPlanbar(leute, maDokumente, typen, maFunktionen, jetzt, einstellungen);
  const nachListe = nichtPlanbar(leute, maDokumente, typen, maFunktionen, jetzt, sdNach);
  const vorId = new Set(vorListe.map((x) => id(x.id)));
  const nachId = new Set(nachListe.map((x) => id(x.id)));

  const neuGesperrt = nachListe.filter((x) => !vorId.has(id(x.id)));
  const neuFrei = vorListe.filter((x) => !nachId.has(id(x.id)));
  const schonGesperrt = vorListe.filter((x) => nachId.has(id(x.id)));

  return Object.freeze({
    gemessen: true, grund: null, regimeVon, regimeNach,
    geaendert: regimeNach !== regimeVon,
    neuGesperrt: Object.freeze(neuGesperrt),
    neuFrei: Object.freeze(neuFrei),
    schonGesperrt: Object.freeze(schonGesperrt),
    anzahlNeuGesperrt: neuGesperrt.length,
    anzahlNeuFrei: neuFrei.length,
  });
}

/** Les phrases de la question, SANS AUCUN NOMBRE DEDANS. C'est la leçon de la
 *  file de décision, écrite noir sur blanc dans `entscheidungen.js` : `tt()`
 *  cherche la clé entière puis coupe sur « (…) », « · », « — » et « : », mais
 *  JAMAIS sur un nombre de tête. Une phrase « 3 Mitarbeiter würden neu
 *  gesperrt » ne trouve donc aucune clé et sort en allemand dans les cinq
 *  autres langues, au moment précis où quelqu'un décide de bloquer un
 *  effectif. Le compte vit dans `anzahl`, les noms dans `namen`, et l'écran
 *  les pose à côté de la phrase traduite. */
export const VORSCHAU_SATZ = Object.freeze({
  nicht_gemessen: NICHT_GEMESSEN,
  bereits_aktiv: "Diese Sperrregel ist bereits aktiv.",
  niemand: "Diese Änderung würde niemanden neu sperren und niemanden freigeben.",
  neu_gesperrt: "Mitarbeiter würden neu gesperrt",
  neu_frei: "Mitarbeiter wären nicht mehr gesperrt",
  weitere: "weitere",
});

/**
 *  CE QUE LA QUESTION DOIT MONTRER, en morceaux que l'écran assemble.
 *
 *  Rend `{ code, text, anzahl, namen, rest, grund }`. L'écran traduit `text`,
 *  pose `anzahl` devant, les `namen` après, et « und <rest> <weitere> » quand
 *  `rest` est positif. Aucun nombre n'entre dans une chaîne traduisible.
 *
 *  Un compte non mesuré se dit DANS la question : la bascule reste possible,
 *  parce qu'une mesure manquante n'est pas une interdiction, mais elle ne se
 *  présente jamais comme un zéro rassurant. `anzahl` vaut alors `null`.
 *
 *  Les noms viennent des données vivantes et ne sont jamais écrits ici.
 */
export function vorschauSatz(vorschau, { grenze = 3 } = {}) {
  const leer = (grund) => Object.freeze({ code: "nicht_gemessen",
    text: VORSCHAU_SATZ.nicht_gemessen, anzahl: null, namen: Object.freeze([]), rest: 0, grund });
  if (!vorschau || typeof vorschau !== "object") return leer(null);
  if (!vorschau.gemessen) return leer(vorschau.grund || null);
  if (!vorschau.geaendert) {
    return Object.freeze({ code: "bereits_aktiv", text: VORSCHAU_SATZ.bereits_aktiv,
      anzahl: null, namen: Object.freeze([]), rest: 0, grund: null });
  }
  const haerter = vorschau.anzahlNeuGesperrt > 0;
  const anzahl = haerter ? vorschau.anzahlNeuGesperrt : vorschau.anzahlNeuFrei;
  if (!anzahl) {
    return Object.freeze({ code: "niemand", text: VORSCHAU_SATZ.niemand,
      anzahl: 0, namen: Object.freeze([]), rest: 0, grund: null });
  }
  const liste = haerter ? vorschau.neuGesperrt : vorschau.neuFrei;
  const namen = (liste || []).slice(0, Math.max(0, grenze))
    .map((x) => String((x && x.name) || "")).filter(Boolean);
  return Object.freeze({
    code: haerter ? "neu_gesperrt" : "neu_frei",
    text: haerter ? VORSCHAU_SATZ.neu_gesperrt : VORSCHAU_SATZ.neu_frei,
    anzahl, namen: Object.freeze(namen), rest: Math.max(0, anzahl - namen.length), grund: null,
  });
}

/**
 *  L'AVANCEMENT DU REGISTRE, pour savoir QUAND la bascule sera possible.
 *
 *  Par fonction : combien de personnes auraient un dossier complet au sens du
 *  régime strict, combien non, et le type de pièce qui manque le plus souvent.
 *  C'est le chiffre que la déclaration appellera pour dire que le système est
 *  prêt et que la saisie avance.
 *
 *  `gemessen: false` quand l'effectif ou le catalogue n'a pas été lu : un
 *  avancement de cent pour cent sur un effectif vide serait le plus flatteur
 *  et le plus faux des chiffres.
 */
export function registerFortschritt({
  mitarbeiter = null, maDokumente = null, dokumentTypen = null, maFunktionen = null,
  jetzt = new Date(),
} = {}) {
  const leute = Array.isArray(mitarbeiter) ? mitarbeiter : [];
  const typen = Array.isArray(dokumentTypen) ? dokumentTypen : [];
  if (!leute.length) {
    return Object.freeze({ gemessen: false, grund: VORSCHAU_UNGEMESSEN.kein_personal,
      jeFunktion: null, vollstaendig: null, offen: null, haeufigsterMangel: null });
  }
  if (!typen.length) {
    return Object.freeze({ gemessen: false, grund: VORSCHAU_UNGEMESSEN.kein_katalog,
      jeFunktion: null, vollstaendig: null, offen: null, haeufigsterMangel: null });
  }
  // Le régime strict, SIMULÉ et jamais activé : c'est le sens de cette lecture.
  const streng = { dokumentRegel: "auch_fehlend" };
  const jeFunktion = new Map();
  const mangel = new Map();
  let vollstaendig = 0;
  let offen = 0;
  for (const m of leute) {
    const fn = funktionenVon(m, maFunktionen);
    const docs = (maDokumente || []).filter((d) => d && d.mitarbeiterId === m.id && !d.deletedAt);
    const p = maPlanbar(docs, typen, fn, jetzt, streng, { maId: m.id });   // DROITS-FUITES B2 : la personne, pour le oui / non du serveur
    if (p.planbar) vollstaendig += 1; else offen += 1;
    // Une personne sans fonction connue n'est pas rangée sous une fonction
    // inventée : elle a sa propre ligne, nommée comme telle.
    const schluessel = fn.length ? fn.map(String) : ["ohne_funktion"];
    for (const f of schluessel) {
      const e = jeFunktion.get(f) || { funktion: f, vollstaendig: 0, offen: 0 };
      if (p.planbar) e.vollstaendig += 1; else e.offen += 1;
      jeFunktion.set(f, e);
    }
    for (const g of (p.gruende || [])) {
      const t = String((g && g.typName) || "");
      if (t) mangel.set(t, (mangel.get(t) || 0) + 1);
    }
  }
  const haeufigster = [...mangel.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
  return Object.freeze({
    gemessen: true, grund: null,
    jeFunktion: Object.freeze([...jeFunktion.values()]
      .sort((a, b) => a.funktion.localeCompare(b.funktion))),
    vollstaendig, offen,
    haeufigsterMangel: haeufigster
      ? Object.freeze({ typName: haeufigster[0], anzahl: haeufigster[1] }) : null,
  });
}
