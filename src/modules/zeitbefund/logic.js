// ============================================================
//  LE ZEITBEFUND — UN SEUL OBJET POUR LA JOURNÉE D'UN HOMME.
//  29.09.2026 · update 17, clause 226 du Wortlaut, phase C bis du concept de
//  professionnalisation (Wortlaut 219, fondation F2 : trois couches de vérité,
//  jamais mélangées ; fondation F1 : une identité stable).
//
//  CE QUI EXISTAIT, ET POURQUOI CE FICHIER NAÎT. La même journée du même homme
//  vit aujourd'hui dans QUATRE magasins qui ne se parlent pas :
//
//    · `state:anwesen`       — la présence, clé `${weekTag}_${bi}_${d}_${pi}`
//    · `state:ist`           — les heures réelles, MÊME clé (`e.id`)
//    · `state:durchfuehrung` — le constat, clé `dwKey(tag,name)` →
//                              `schichten[dsKey(e)]`, une AUTRE forme
//    · `state:antraege`      — Urlaub et Krank, par période, sans Schicht
//
//  …plus `state:conf2`, la PROMESSE (Bestätigung), qui n'est ni l'une ni les
//  autres. Cinq écrans écrivent dans ces magasins, chacun avec sa propre idée
//  de ce qu'est « absent ». La maison a déjà payé cette dispersion : S63 (deux
//  magasins sur le même écran, seul le second commandait l'argent), S05 (une
//  absence sans motif n'est pas un constat), n°194 (un fait compté deux fois
//  sous deux noms).
//
//  L'OBJET QUE CE FICHIER DÉFINIT ne remplace aucun de ces magasins
//  aujourd'hui : il les REND LISIBLES ENSEMBLE. L'adaptateur voisin
//  (`adapter.js`) le recompose depuis les quatre, le repository écrit par ses
//  commandes et miroite vers les anciennes clés tant qu'un lecteur les lit.
//
//  TROIS RÈGLES QUE CE FICHIER TIENT, ET QU'AUCUN APPELANT NE PEUT CONTOURNER :
//
//  ① LE PLAN NE SE RÉÉCRIT JAMAIS. `plan` est une COPIE de lecture du
//     Wochenplan (heures prévues, fonction, chantier). Aucune commande n'y
//     touche : le réel se pose À CÔTÉ du prévu, jamais par-dessus (Wortlaut,
//     entrée 109 : « l'Ist se corrige À LA MAIN, il ne se déduit pas du plan »).
//
//  ② UN MAGASIN MUET DIT « offen », JAMAIS « anwesend ». C'est la leçon du
//     15e faux vert et de [[un-inconnu-montre-comme-un-fait]] : `null` n'est
//     pas `[]`, et une case vide n'est pas un OK. `x || {}` est interdit ici
//     sur un champ absent — il rendrait des unités inertes qui se calculent
//     très bien en rendant zéro.
//
//  ③ TOUTE VALEUR PORTE SA PROVENANCE. `quelle` = { wer, wann, kanal } et le
//     canal est l'un des six que la clause 226 nomme. Un Zeitbefund sans
//     provenance n'est pas un Befund : c'est une rumeur.
//
//  Logique PURE : aucun React, aucune lecture de magasin, aucune écriture.
// ============================================================
import { clean, namensSchluessel } from "../../lib/format.js";
import { DURCH_STATUS, praesenzGrundFehler } from "../durchfuehrung/logic.js";

export const ZEITBEFUND_KEY = "state:zeitbefunde";
export const ZEITBEFUND_QK = ["zeitbefund"];

/** Le domaine de la matrice des droits — UNE entrée pour tout l'update 17
 *  (clause 226 : « Une seule règle de droits : `zeitbefund` dans la matrice »). */
export const ZEITBEFUND_BEREICH = "zeitbefund";

// ------------------------------------------------------------
//  LES SIX CANAUX DE LA CLAUSE 226, mot pour mot : « la source de chaque
//  valeur (qui, quand, par quel canal : Sakra au téléphone, Einsatzleiter,
//  Lohn, LNB, import) », plus `nach_plan` — le seul canal qui ne vient de
//  personne, et qui doit donc se DIRE (voir `kastenNachPlan`).
// ------------------------------------------------------------
export const KANAELE = ["sakra", "einsatzleiter", "lohn", "lnb", "import", "nach_plan"];

/** Les trois états de présence. `offen` est le DÉFAUT et il le reste : il dit
 *  « personne n'a encore regardé », ce qui n'est ni une présence ni une
 *  absence. Voir la règle ② de l'en-tête. */
export const PRAESENZ_STATUS = ["anwesend", "abwesend", "offen"];

/** LES TROIS ÉTATS DE DÉPLACEMENT DU TÉLÉPHONE, qui vivent dans la MÊME case
 *  que la présence (`state:anwesen`) depuis bien avant l'update 17, et n'en
 *  sont PAS une : « unterwegs » ne dit pas qu'un homme a travaillé, il dit
 *  qu'il roule.
 *
 *  14.10.2026 · LAUF 4 · D1 — LA LISTE DESCEND ICI, à côté de celle des
 *  présences, et `einbindung.js` la RÉEXPORTE au lieu d'en tenir une seconde
 *  (doctrine S-072 : deux listes pour un seul fait divergent toujours). Elle
 *  était là-haut quand une seule porte s'en servait — en ÉCRITURE, pour
 *  refuser ces mots. Deux lecteurs s'en servent maintenant, et un lecteur ne
 *  peut pas importer la porte d'écriture sans boucler. */
export const FAHRT_STATUS = ["unterwegs", "vorort", "feierabend"];

/** Le constat de Durchführung — la MÊME liste que `durchfuehrung/logic.js`,
 *  IMPORTÉE et non recopiée : deux listes pour un seul fait divergent toujours
 *  (doctrine S-072). */
export { DURCH_STATUS };

// ------------------------------------------------------------
//  L'IDENTITÉ (F1) — `sid` + personne, et le JOUR quand il n'y a pas de
//  Schicht.
//
//  POURQUOI DEUX FORMES ET PAS UNE. Une absence se pose sur des jours où
//  l'homme n'était PAS planifié : il n'y a pas de Schicht, donc pas de `sid`,
//  et forcer une clé de Schicht reviendrait à inventer une Schicht qui n'a
//  jamais existé. La clause 226 tranche : « par jour pour une absence sans
//  Schicht ». Les deux formes se distinguent par leur préfixe, jamais par
//  devinette.
// ------------------------------------------------------------
const pTeil = (person) => {
  if (!person) return "";
  const n = typeof person === "string" ? person : (person.name || "");
  return namensSchluessel(n);
};

/** L'identifiant d'un Zeitbefund. Rend "" quand il manque de quoi identifier —
 *  on ne fabrique pas une clé sur du vide (elle se rangerait, et se perdrait). */
export function zeitbefundId({ sid = "", tag = "", person = null } = {}) {
  const p = pTeil(person);
  if (!p) return "";
  const s = clean(sid);
  if (s) return `s:${s}|p:${p}`;
  const t = String(tag || "").slice(0, 10);
  if (!t) return "";
  return `t:${t}|p:${p}`;
}

/** Ce qu'un identifiant porte, relu — pour que l'écran n'ait pas à le découper
 *  à la main (et à se tromper sur le `|` d'un nom qui en contiendrait un). */
export function idTeile(id) {
  const m = String(id || "").match(/^(s|t):([^|]*)\|p:(.*)$/);
  if (!m) return null;
  return m[1] === "s"
    ? { sid: m[2], tag: "", person: m[3] }
    : { sid: "", tag: m[2], person: m[3] };
}

// ------------------------------------------------------------
//  LA PROVENANCE — règle ③.
// ------------------------------------------------------------
/** Une provenance recevable, ou `null`. Jamais un objet à moitié rempli : un
 *  `{ wer: null, kanal: null }` se lit comme une provenance alors qu'il n'en
 *  est pas une (c'est exactement `x || {}`, interdit ici). */
export function quelleVon({ wer = "", wann = "", kanal = "" } = {}) {
  const k = clean(kanal);
  if (!KANAELE.includes(k)) return null;
  return {
    wer: clean(wer) || null,
    wann: String(wann || "").trim() || null,
    kanal: k,
  };
}

/** Ce qui empêche d'écrire une valeur sans provenance — "" si elle est là. */
export function quelleFehler(kanal) {
  const k = clean(kanal);
  if (!k) return KEIN_KANAL;
  if (!KANAELE.includes(k)) return UNBEKANNTER_KANAL;
  return "";
}

export const KEIN_KANAL = "Ohne Kanal ist der Wert kein Befund — wer hat ihn gemeldet?";
export const UNBEKANNTER_KANAL = "Unbekannter Kanal";

// ------------------------------------------------------------
//  LA PRÉSENCE — deux portes, deux régimes, et c'est la DÉCISION 38 du
//  06.09 qui l'a voulu ainsi (voir `durchfuehrung/logic.js`, l. 137) :
//
//   · `melden`        — le Sakra CONSTATE qui manque, motif FACULTATIF ;
//   · `qualifizieren` — l'Einsatzleitung TRANCHE, motif OBLIGATOIRE.
//
//  La seconde règle vit déjà en logique pure chez la Durchführung
//  (`praesenzGrundFehler`) : on l'APPELLE, on ne la recopie pas.
// ------------------------------------------------------------
export { praesenzGrundFehler };

export const PRAESENZ_UNBEKANNT = "Unbekannter Präsenzstatus";

/** Ce qui empêche d'écrire un statut de présence — "" si recevable. */
export function praesenzStatusFehler(status) {
  const s = clean(status);
  if (!s) return PRAESENZ_UNBEKANNT;
  return PRAESENZ_STATUS.includes(s) ? "" : PRAESENZ_UNBEKANNT;
}

// ------------------------------------------------------------
//  LE SAKRA : SA PROPRE ÉQUIPE, LE JOUR MÊME, SANS QUALIFIER.
//
//  Clause 226, mot pour mot : « le Sakra signale (présent, absent, heures)
//  pour sa propre équipe et le jour même, sans qualifier ».
//
//  LA GARDE VIT ICI et pas dans l'écran, pour la raison de toujours : l'écran
//  n'est pas la seule porte (S-072). Un Sakra qui pointerait l'équipe d'un
//  autre chantier, ou la veille, écrirait un fait qu'il n'a pas vu — et ce
//  fait commande la paie.
//
//  CE QU'ELLE NE FAIT PAS : elle ne juge que ce qu'elle SAIT. Sans équipe
//  connue (`melderTeam` absent) ou sans jour (`heute` absent), elle se tait —
//  l'absence de donnée n'est pas une preuve de faute (même règle que
//  `korrekturKontext`, durchfuehrung/repository.js l. 151).
// ------------------------------------------------------------
export const SAKRA_FREMDES_TEAM =
  "Nur für das eigene Team — diese Schicht gehört zu einer anderen Baustelle";
export const SAKRA_ANDERER_TAG =
  "Nur für heute — ältere Tage meldet die Einsatzleitung";
export const SAKRA_QUALIFIZIERT_NICHT =
  "Der Sakra meldet, er qualifiziert nicht — den Grund trägt die Einsatzleitung ein";

/** @returns {string} le message de refus, ou "" si la Meldung est recevable. */
export function sakraFehler({ melderTeam = null, schichtTeam = null,
  tag = "", heute = "", grund = "" } = {}) {
  const mt = clean(melderTeam), st = clean(schichtTeam);
  if (mt && st && mt !== st) return SAKRA_FREMDES_TEAM;
  const t = String(tag || "").slice(0, 10), h = String(heute || "").slice(0, 10);
  if (t && h && t !== h) return SAKRA_ANDERER_TAG;
  if (clean(grund)) return SAKRA_QUALIFIZIERT_NICHT;
  return "";
}

// ------------------------------------------------------------
//  LES CORRECTIONS — RÈGLE DE L'UPDATE 16.
//
//  Clause 226 : « les corrections (règle de l'update 16 : catégorie de motif
//  et texte, “gesehen” par chefin, teamleiter, master ; un mois clos ne se
//  corrige plus) ».
//
//  UNE CATÉGORIE N'EST PAS UN ORNEMENT. C'est la leçon de S-072 et de S05,
//  écrite deux fois dans `durchfuehrung/logic.js` : « Krank gemeldet » et
//  « nicht erschienen » sont moralement opposés, et c'est ce mot-là qu'un
//  humain lit avant de décider. Un texte libre seul ne se compte pas, ne se
//  filtre pas, et ne se relit pas six mois plus tard.
//
//  ET UN REFUS DIT POURQUOI ([[refus-motif-obligatoire]]) : chaque message
//  ci-dessous nomme ce qui manque, jamais « nicht erlaubt » tout court.
// ------------------------------------------------------------
export const KORREKTUR_KATEGORIEN = [
  { id: "tippfehler", label: "Tippfehler bei der Eingabe" },
  { id: "falsche_person", label: "Auf die falsche Person gebucht" },
  { id: "zeit_falsch", label: "Uhrzeit war falsch erfasst" },
  { id: "nachgemeldet", label: "Später nachgemeldet" },
  { id: "abwesenheit_falsch", label: "Abwesenheit falsch eingeordnet" },
  // 30.09.2026 — UPDATE 16, clauses 222 et 223. Les motifs du TERRAIN, ceux
  // du décompte du Lohn-Manager. Ils s'ajoutent au catalogue au lieu d'ouvrir
  // une seconde liste : un motif est un motif, et `korrekturKategorieLabel`
  // doit savoir nommer TOUTES les lignes du Verlauf, y compris les siennes.
  // Le quatrième motif du concept est `sonstiges` : il existe déjà ci-dessous,
  // et le dédoubler aurait fait deux identifiants pour un seul mot.
  { id: "einsatz_nicht_erfasst", label: "Einsatz nicht erfasst" },
  { id: "schicht_vor_ort_geaendert", label: "Schicht vor Ort verlängert oder verkürzt" },
  { id: "fehler_im_plan", label: "Fehler im Plan" },
  { id: "sonstiges", label: "Sonstiges" },
];
export const korrekturKategorieLabel = (id) =>
  (KORREKTUR_KATEGORIEN.find((k) => k.id === clean(id)) || {}).label || "";

/** Qui peut poser le « gesehen » d'une correction — clause 226, à la lettre. */
export const GESEHEN_ROLLEN = ["chefin", "teamleiter", "master"];

export const KORREKTUR_OHNE_KATEGORIE =
  "Kategorie ist Pflicht — ohne sie lässt sich die Korrektur später nicht einordnen";
export const KORREKTUR_KATEGORIE_UNBEKANNT = "Unbekannte Kategorie";
export const KORREKTUR_OHNE_TEXT =
  "Text ist Pflicht — die Kategorie sagt was, der Text sagt warum";
export const GESEHEN_FALSCHE_ROLLE =
  "Dieses Profil kann eine Korrektur nicht als gesehen markieren";

/** Ce qui empêche d'écrire une correction — "" si elle est recevable.
 *  La garde du MOIS CLOS n'est PAS ici : elle vit dans `korrekturPruefen`
 *  (durchfuehrung/abschluss.js), une règle déjà écrite, déjà mesurée, et que
 *  le repository appelle. Deux gardes pour un seul verrou finiraient par se
 *  contredire — c'est le piège du SINGLE_SOURCE. */
export function korrekturFehler({ kategorie = "", text = "" } = {}) {
  const k = clean(kategorie);
  if (!k) return KORREKTUR_OHNE_KATEGORIE;
  if (!KORREKTUR_KATEGORIEN.some((x) => x.id === k)) return KORREKTUR_KATEGORIE_UNBEKANNT;
  if (!clean(text)) return KORREKTUR_OHNE_TEXT;
  return "";
}

/** Ce qui empêche de poser le « gesehen » — "" si la personne peut le poser. */
export function gesehenFehler(rolle) {
  return GESEHEN_ROLLEN.includes(clean(rolle).toLowerCase()) ? "" : GESEHEN_FALSCHE_ROLLE;
}

// ------------------------------------------------------------
//  « NACH PLAN » NE SE DÉDUIT JAMAIS — clause 226 et fondation F2.
//
//  Reprendre les heures du plan comme heures réelles est le geste le plus
//  commode de tout l'update 17, et le plus dangereux : il fabrique un Befund
//  à partir d'un Plan, exactement ce que F2 interdit (« une couche supérieure
//  ne se déduit jamais d'une inférieure »). Il reste donc possible — c'est le
//  cas courant du chantier où tout s'est passé comme prévu — mais il porte le
//  canal `nach_plan`, il exige une confirmation EXPLICITE, et il n'arrive
//  jamais par défaut.
// ------------------------------------------------------------
export const NACH_PLAN_UNBESTAETIGT =
  "Planzeiten als Ist übernehmen ist eine Entscheidung — sie muss bestätigt werden";
export const NACH_PLAN_OHNE_ZEITEN =
  "Diese Schicht hat keine Planzeiten — es gibt nichts zu übernehmen";

/** @returns {string} le refus, ou "" si la reprise est recevable. */
export function nachPlanFehler({ bestaetigt = false, von = "", bis = "" } = {}) {
  if (bestaetigt !== true) return NACH_PLAN_UNBESTAETIGT;
  if (!clean(von) || !clean(bis)) return NACH_PLAN_OHNE_ZEITEN;
  return "";
}

// ------------------------------------------------------------
//  L'OBJET LUI-MÊME.
//
//  `leererZeitbefund` est le SEUL constructeur : il pose les champs à leur
//  valeur d'IGNORANCE — `null` pour ce qui n'est pas connu, `offen` pour la
//  présence et le constat, `[]` pour les corrections (une liste vide EST une
//  liste : personne n'a corrigé). La différence entre `null` et `[]` est
//  gardée dans tout ce fichier.
// ------------------------------------------------------------
export function leererZeitbefund({ sid = "", tag = "", person = null, ort = null } = {}) {
  const name = typeof person === "string" ? person : ((person && person.name) || "");
  const maId = (person && typeof person === "object" && person.maId) || null;
  return {
    id: zeitbefundId({ sid, tag, person }),
    sid: clean(sid) || null,
    tag: String(tag || "").slice(0, 10) || null,
    person: { name: clean(name), maId },
    // Les coordonnées des anciennes clés — le temps de la transition, et dit
    // comme tel : c'est par elles que le miroir retrouve sa case.
    ort: ort ? { weekTag: ort.weekTag ?? null, bi: ort.bi ?? null,
      d: ort.d ?? null, pi: ort.pi ?? null } : null,
    plan: null,          // règle ① : jamais réécrit
    versprechen: null,   // la Bestätigung — une PROMESSE, pas un constat
    praesenz: { status: "offen", grund: null, quelle: null },
    // 14.10.2026 · LAUF 4 · D1 — L'ÉTAT DE TRAJET DU TÉLÉPHONE, À PART.
    // `state:anwesen` porte, dans la MÊME case que la présence, l'état de
    // déplacement (`FAHRT_STATUS`, einbindung.js) : `unterwegs`, `vorort`,
    // `feierabend`. Ce n'est NI une présence NI une absence au sens de la
    // clause 226 — « unterwegs » ne dit pas qu'un homme a travaillé, il dit
    // qu'il roule. Le recopier dans `praesenz.status` faisait passer la
    // journée pour renseignée devant la clôture du mois (constat ④ de M4).
    // Il voyage donc sous son propre nom, et `null` veut dire « le magasin
    // ne porte aucun état de trajet », jamais « il est rentré ».
    fahrt: null,
    ist: null,           // règle ② : muet ≠ zéro heure
    durchfuehrung: { status: "offen", grundId: null, notiz: null, quelle: null },
    abwesenheit: null,
    korrekturen: [],
    // 30.09.2026 · update 16 — le décompte du Lohn-Manager. `null` veut dire
    // qu'il n'a rien décompté : ce n'est PAS zéro heure, c'est « il n'a pas
    // repris cette journée ». Il est DÉRIVÉ de `korrekturen` (abrechnung.js)
    // et ne se pose jamais à la main sur ce squelette.
    abrechnung: null,
    // Le fil de Klärung est RÉFÉRENCÉ, jamais copié (clause 226) : il vit
    // dans `modules/ln/klaerung.js` et une seconde copie divergerait.
    klaerungRef: null,
  };
}

/** Ce que l'écran montre en un mot — et c'est une PASTILLE, jamais la couleur
 *  d'un bouton ([[faux-vert-picto-du-bouton]]). Ce module rend le mot et la
 *  teinte ; le composant les met dans sa pastille. */
export const PRAESENZ_META = {
  anwesend: { wort: "anwesend", chip: "green" },
  abwesend: { wort: "abwesend", chip: "red" },
  offen: { wort: "noch offen", chip: "slate" },
};
export const praesenzMeta = (s) => PRAESENZ_META[clean(s)] || PRAESENZ_META.offen;

/**
 *  LE JETON D'UN COUP D'ŒIL — CE QUE LA CASE BRUTE DE `state:anwesen` A LE
 *  DROIT DE MONTRER. 14.10.2026 · LAUF 4 · D1, moitié ⑤ du constat ④ de M4.
 *
 *  LE DÉFAUT QU'IL FERME. Le jeton du Cockpit « HEUTE IM EINSATZ »
 *  (`src/legacy/App.jsx`) rendait `<span className="wchip green">` SANS
 *  CONDITION, et nommait « 🏁 Feierabend » tout ce qui n'était ni `vorort` ni
 *  `unterwegs`. Par la table de vérité de ce ternaire, un `abwesend`
 *  CONSTATÉ — une absence qualifiée, avec son motif — s'affichait donc en
 *  VERT sous le mot « Feierabend » : [[faux-vert-picto-du-bouton]], et le
 *  pire des faux verts, celui qui dit qu'un homme est là quand on sait qu'il
 *  n'y est pas. Une entrée de l'ANCIENNE forme nue (une chaîne au lieu d'un
 *  objet, App.jsx l. 13595) tombait du même côté : `a.st` valait `undefined`,
 *  donc « Feierabend », donc vert.
 *
 *  CE QU'IL REND. Le mot ET la teinte, jamais la couleur d'un bouton : ce
 *  module rend la paire, le composant la met dans sa pastille. Et `null`
 *  quand la case ne porte rien qui se montre — muet, `offen`, ou un mot
 *  qu'aucune des deux listes ne connaît. MONTRER RIEN EST LE SEUL CHOIX
 *  HONNÊTE dans ces trois cas : le Cockpit est un coup d'œil, et une pastille
 *  posée sur un mot inconnu ne pourrait que se tromper de couleur. La case
 *  reste lisible en entier, elle, dans la Zeiterfassung, par `praesenzMeta`.
 *
 *  AUCUNE CHAÎNE NEUVE. Les trois libellés de trajet sont ceux d'hier, au
 *  caractère près, et `anwesend`/`abwesend` sont déjà au dictionnaire : la
 *  correction ne demande rien à D1 ni à D2 côté i18n.
 */
export const ANWESEN_JETON = {
  // ① Les trois états de trajet. Seul `vorort` est vert : le téléphone dit
  //    qu'il EST sur le chantier. « unterwegs » est en route et pas encore
  //    arrivé — ambre, pas vert. « feierabend » est la journée finie : neutre,
  //    parce que ce n'est une affirmation sur rien de ce qui a été fait.
  vorort: { wort: "🟢 vor Ort", chip: "green" },
  unterwegs: { wort: "🚗 unterwegs", chip: "amber" },
  feierabend: { wort: "🏁 Feierabend", chip: "slate" },
  // ② Les deux constats de présence, avec LES MÊMES teintes que la pastille
  //    de la Zeiterfassung (`PRAESENZ_META`) : deux écrans qui montrent la
  //    même case ne la peignent pas de deux couleurs. `abwesend` est ROUGE et
  //    ne s'appelle plus « Feierabend ».
  anwesend: { wort: "anwesend", chip: PRAESENZ_META.anwesend.chip },
  abwesend: { wort: "abwesend", chip: PRAESENZ_META.abwesend.chip },
};

/** @param roh la case brute de `state:anwesen` — objet (depuis S05) ou chaîne
 *      nue (entrées anciennes). Les deux passent, et aucune ne peint en vert
 *      ce qui ne l'est pas.
 *  @returns {{wort:string, chip:string}|null} */
export function anwesenJeton(roh) {
  if (roh == null) return null;
  const st = clean(typeof roh === "object" ? roh.st : roh);
  return ANWESEN_JETON[st] || null;
}

/** Un Zeitbefund est-il COMPLET au sens de la clôture ? Rend la liste de ce
 *  qui manque, NOMMÉ — jamais un booléen nu (un « non » sans motif ne fait que
 *  déplacer la question, §5.2). */
export function wasFehlt(zb) {
  const out = [];
  if (!zb) return out;
  if (zb.praesenz && zb.praesenz.status === "offen") out.push("praesenz");
  if (zb.praesenz && zb.praesenz.status === "abwesend" && !clean(zb.praesenz.grund))
    out.push("abwesenheitsgrund");
  if (zb.durchfuehrung && zb.durchfuehrung.status === "offen") out.push("durchfuehrung");
  // L'Ist ne se réclame que d'une personne qu'on dit PRÉSENTE : réclamer les
  // heures d'un absent, c'est réclamer des heures qui n'existent pas.
  if (zb.praesenz && zb.praesenz.status === "anwesend"
    && !(zb.ist && clean(zb.ist.von) && clean(zb.ist.bis))) out.push("ist");
  return out;
}

/** Les personnes encore `offen` d'un lot — ce que la clôture de mois NOMME
 *  quand elle refuse (clause 226 ; §5.2 : « une Ampel qui dit rouge sans dire
 *  pourquoi ne fait que déplacer la question »). */
export function offeneNamen(liste = []) {
  const noms = [];
  for (const zb of liste || []) {
    if (!zb) continue;
    if (wasFehlt(zb).length) {
      const n = clean(zb.person && zb.person.name);
      if (n && !noms.includes(n)) noms.push(n);
    }
  }
  return noms.sort((a, b) => a.localeCompare(b));
}
