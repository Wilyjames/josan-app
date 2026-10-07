// ============================================================
//  SMART · LOT E, PARTIE 1 — « VERBUNDEN » : CE QUI EST RELIÉ À UN OBJET.
//  (Concept Assistent V5 + SMART, version 2, §2.4.)
//
//  « Toute personne, Baustelle, Schicht, LN, véhicule, document, mois,
//  Auftrag ouvre un volet "Verbunden" qui montre tout ce qui lui est relié à
//  travers les modules, et mène à chacun d'un clic. […] Le volet lit les
//  fonctions qui servent déjà chaque écran ; il ne calcule rien de neuf. Ce
//  qu'il n'a pas pu lire se dit "nicht gelesen". »
//
//  LA RÈGLE QUI GOUVERNE CE FICHIER, ET DONT TOUT LE RESTE DÉCOULE : il
//  N'ÉTABLIT AUCUN FAIT. Il appelle `weekEinsaetze` pour les vacations,
//  `maPlanbar` pour les pièces, `nkFuerProbe` pour les écarts,
//  `entscheidungenFuer` pour la file — les mêmes fonctions, aux mêmes
//  arguments, que les écrans qui les montrent déjà. Un deuxième calcul de la
//  même question est la faute que ce dépôt traque depuis le n°97 : deux
//  écrans finiraient par répondre deux choses sur le même homme.
//
//  ============================================================
//  DEUX FAÇONS DE NE PAS SAVOIR, ET ELLES NE SE CONFONDENT PAS.
//
//  Le §2.4 dit « ce qu'il n'a pas pu lire se dit nicht gelesen ». Mais un
//  groupe peut être muet pour deux raisons très différentes, et les ranger
//  sous le même mot ferait exactement le défaut du n°450 et de
//  [[une-source-absente-et-un-zero-disent-deux-choses]] :
//
//    · `quelle_fehlt`        — l'écran appelant n'a pas mis cette source dans
//                              le monde. Il a peut-être ses raisons (un droit,
//                              un magasin froid) ; le volet ne peut rien en
//                              dire, et c'est à l'écran de la fournir.
//    · `nicht_angeschlossen` — le lecteur de ce groupe n'est pas encore écrit
//                              dans CE fichier. Ce n'est pas une absence de
//                              donnée : c'est une dette de code, et elle est
//                              nommée pour ne pas se déguiser en l'autre.
//
//  Les deux rendent `gelesen: false`, parce que dans les deux cas le volet ne
//  sait rien. Mais `grund` dit lequel, et l'écran peut écrire la bonne phrase.
//
//  ============================================================
//  AUCUN NOMBRE DANS UN TEXTE, AUCUN NOM DANS UNE CLÉ.
//
//  Chaque entrée porte `text` (une clé allemande, traduisible, SANS nombre et
//  SANS nom propre), `zahl` (le nombre, ou `null`) et `namen` (les noms, à
//  côté). C'est la règle de [[une-phrase-qui-porte-un-nombre-nest-pas-une-cle]]
//  et celle de `kopfPunkt` dans lib/kompass.js, qu'on suit à la lettre : une
//  phrase qui porte son nombre n'est pas traduisible, et la maison parle six
//  langues.
// ============================================================
import { weekEinsaetze, geplanteSchicht } from "../woche.js";
import { gleicherName, clean } from "../format.js";
import { entscheidungenFuer } from "../entscheidungen.js";
import { betrifftPerson, betrifftSchicht } from "../kompass.js";
import { fileGelesen } from "../../modules/koordination/sichten.js";
import { maPlanbar } from "../../modules/verwaltung/logic.js";
import { nkFuerProbe } from "../audit/nichtkonformitaeten.js";

const txt = (v) => clean(v == null ? "" : String(v));

/** Les sept dimensions du concept (§2.5). La liste vit ici en attendant
 *  `lib/smart/dimensionen.js` de la fenêtre SMART ; quand il arrive, ce
 *  fichier l'importe et SUPPRIME la sienne — deux listes du même catalogue
 *  divergeraient au premier ajout. */
export const VERBUNDEN_DIMENSIONEN = Object.freeze(
  ["zwilling", "vorschau", "assistent", "erfahrung", "kompass", "kette", "radar"]);

/** Pourquoi un groupe n'a rien pu dire. Jamais `null` quand `gelesen` est faux. */
export const VERBUNDEN_GRUND = Object.freeze({
  quelle_fehlt: "Diese Quelle wurde dem Schirm nicht mitgegeben.",
  nicht_angeschlossen: "Diese Gruppe ist noch nicht angeschlossen.",
  ohne_profil: "Ohne Profil wird die Aufgabenliste nicht gelesen: sie trägt Rechte.",
});

const gruppe = (titel, dimension, eintraege, { gelesen = true, grund = null } = {}) => ({
  titel, dimension, gelesen, grund, eintraege: gelesen ? eintraege : [],
});
const ungelesen = (titel, dimension, grund) => gruppe(titel, dimension, [], { gelesen: false, grund });
const eintrag = (text, { namen = [], zahl = null, ziel = null } = {}) => ({
  text, namen, zahl: Number.isFinite(zahl) ? zahl : null, ziel,
});

/** Une clé est-elle dans le monde ? `undefined` = pas mise ; `null` = « j'ai
 *  regardé et je ne sais pas ». Les deux veulent dire « pas lisible », comme
 *  pour la file (`weltFuerKoordination`). */
const hat = (welt, schluessel) => !!welt && typeof welt === "object"
  && welt[schluessel] !== undefined && welt[schluessel] !== null;

// ------------------------------------------------------------
//  LES VACATIONS — `weekEinsaetze`, et le nom EFFECTIF.
//
//  W1 (clause 241) et le Wortlaut 376 : « c est le nom de abgerechnet als qui
//  va au chantier ». `weekEinsaetze` pose déjà `e.name` à la personne
//  EFFECTIVE (`effektiveZelle` : « abgerechnet als » quand il est rempli,
//  « gemeldet als » sinon). On lit donc `e.name` et rien d'autre — reconstruire
//  la règle ici donnerait un troisième juge du même nom.
// ------------------------------------------------------------
function alleEinsaetze(weeks) {
  const out = [];
  for (const w of weeks || []) {
    if (!w) continue;
    for (const e of weekEinsaetze(w)) out.push({ ...e, weekTag: w.tag, monday: w.monday });
  }
  return out;
}

function schichtenDerPerson(welt, name) {
  if (!hat(welt, "weeks")) return ungelesen("Schichten", "zwilling", "quelle_fehlt");
  const meine = alleEinsaetze(welt.weeks).filter((e) => gleicherName(e.name, name) && geplanteSchicht(e));
  const jeWoche = new Map();
  for (const e of meine) {
    const k = txt(e.weekTag) || "?";
    jeWoche.set(k, (jeWoche.get(k) || 0) + 1);
  }
  const eintraege = [...jeWoche.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([woche, n]) => eintrag("Schichten in dieser Woche", {
      namen: [woche], zahl: n, ziel: { view: "plan", anker: "wochenplan.gitter" },
    }));
  return gruppe("Schichten", "zwilling", eintraege);
}

// ------------------------------------------------------------
//  LES PIÈCES ET LEURS ÉCHÉANCES — `maPlanbar`, le juge unique.
//
//  Il rend `{ planbar, gruende, gesperrteFunktionen, alleFunktionen }`, et
//  chaque motif porte son type et SA raison : périmé avec sa date, non
//  contrôlé avec son état, ou manquant. Le volet les recopie ; il ne décide
//  pas lui-même ce qui bloque.
// ------------------------------------------------------------
function unterlagenDerPerson(welt, name) {
  if (!hat(welt, "maDokumente") || !hat(welt, "dokumentTypen")) {
    return ungelesen("Unterlagen & Fristen", "radar", "quelle_fehlt");
  }
  const meine = (welt.maDokumente || []).filter((d) => d && gleicherName(d.maName || d.name, name));
  const funktionen = (welt.funktionenJePerson && welt.funktionenJePerson[name]) || [];
  const stand = maPlanbar(meine, welt.dokumentTypen, funktionen,
    welt.jetzt ? new Date(welt.jetzt) : new Date(), welt.einstellungen || null);
  const eintraege = stand.gruende.map((g) => eintrag(
    g.fehlt ? "Voraussetzung fehlt"
      : g.ablaufAm ? "Nachweis abgelaufen"
        : "Nachweis nicht geprüft",
    { namen: [txt(g.typName), txt(g.ablaufAm)].filter(Boolean),
      ziel: { view: "dokumente", anker: "dokumente.liste" } }));
  if (!eintraege.length && stand.planbar) {
    eintraege.push(eintrag("Alle Voraussetzungen erfüllt",
      { ziel: { view: "dokumente", anker: "dokumente.liste" } }));
  }
  return gruppe("Unterlagen & Fristen", "radar", eintraege);
}

// ------------------------------------------------------------
//  LES TÂCHES DE LA FILE — `entscheidungenFuer` puis `betrifftPerson` /
//  `betrifftSchicht`, exactement comme `mappeKopf` (lib/kompass.js).
//
//  SANS PROFIL, ON NE LIT RIEN, et c'est délibéré. `kompass.js` possède bien
//  un `entscheidungenAlle` qui court-circuite la matrice, mais il n'est PAS
//  exporté, et son commentaire dit pourquoi en toutes lettres : « il reste
//  privé plutôt qu'exporté pour qu'on voie, à cet endroit précis, qu'aucun
//  droit n'est contourné » — là-bas, la borne est la liste fermée
//  `KOMPASS_SAKRA_REGELN`. Ici, il n'y a aucune liste fermée : un volet qui
//  lirait la file entière montrerait à chacun les tâches de tous. On exige
//  donc le profil, et son absence se DIT.
// ------------------------------------------------------------
function aufgabenZu(welt, profil, trifft) {
  if (!fileGelesen(welt)) return ungelesen("Offene Aufgaben", "kompass", "quelle_fehlt");
  if (!txt(profil)) return ungelesen("Offene Aufgaben", "kompass", "ohne_profil");
  const alle = entscheidungenFuer(profil, welt);
  const eintraege = [];
  for (const e of alle) {
    if (e.nichtGemessen) continue;      // un inconnu n'est pas une tâche
    if (!trifft(e)) continue;
    eintraege.push(eintrag(txt(e.text), {
      namen: [txt(e.baustelle), txt(e.person)].filter(Boolean),
      zahl: Number.isFinite(e.anzahl) ? e.anzahl : null,
      ziel: { view: txt(e.ziel) || null, anker: null },
    }));
  }
  return gruppe("Offene Aufgaben", "kompass", eintraege);
}

// ------------------------------------------------------------
//  LES ÉCARTS D'UN CHANTIER — `nkFuerProbe`, le lecteur de l'Audit-Probe.
//  Même `ziel` que lui (`{ art, id }`) : un second format de cible ferait
//  deux périmètres pour la même question.
// ------------------------------------------------------------
function maengelDerBaustelle(welt, name) {
  if (!hat(welt, "nichtkonformitaeten")) {
    return ungelesen("Mängel & Maßnahmen", "radar", "quelle_fehlt");
  }
  // `nkFuerProbe` rend une liste de `{ id, korrekturGemeldet,
  // wirksamkeitGeprueft, status }` — et RIEN D'AUTRE. Pas de titre, pas de
  // texte : on ne lit donc que ce qu'elle donne. Inventer `n.titel` aurait
  // rendu des noms vides sans qu'aucun banc ne s'en aperçoive.
  const liste = nkFuerProbe(welt.nichtkonformitaeten, {
    ziel: { art: "baustelle", id: name }, zeitraum: welt.zeitraum || null,
  });
  const jeStatus = new Map();
  for (const n of liste) {
    const s = txt(n && n.status) || "unbekannt";
    jeStatus.set(s, (jeStatus.get(s) || 0) + 1);
  }
  const eintraege = [...jeStatus.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([status, n]) => eintrag("Mängel in diesem Zustand", {
      namen: [status], zahl: n, ziel: { view: "qmcockpit", anker: "qm.nichtkonformitaeten" },
    }));
  return gruppe("Mängel & Maßnahmen", "radar", eintraege);
}

function personenDerBaustelle(welt, name) {
  if (!hat(welt, "weeks")) return ungelesen("Personen", "zwilling", "quelle_fehlt");
  const dort = alleEinsaetze(welt.weeks)
    .filter((e) => geplanteSchicht(e) && txt(e.baustelle).toLowerCase() === txt(name).toLowerCase());
  const namen = [...new Set(dort.map((e) => txt(e.name)).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, "de"));
  return gruppe("Personen", "zwilling", namen.length
    ? [eintrag("Eingeplante Personen", { namen, zahl: namen.length, ziel: { view: "plan", anker: "wochenplan.gitter" } })]
    : []);
}

function schichtenDerBaustelle(welt, name) {
  if (!hat(welt, "weeks")) return ungelesen("Schichten", "zwilling", "quelle_fehlt");
  const dort = alleEinsaetze(welt.weeks)
    .filter((e) => geplanteSchicht(e) && txt(e.baustelle).toLowerCase() === txt(name).toLowerCase());
  const jeTag = new Map();
  for (const e of dort) {
    const k = `${txt(e.weekTag)}|${e.tag}`;
    jeTag.set(k, (jeTag.get(k) || 0) + 1);
  }
  const eintraege = [...jeTag.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([k, n]) => eintrag("Schichten an diesem Tag", {
      namen: [k.split("|")[0]], zahl: n, ziel: { view: "plan", anker: "wochenplan.gitter" },
    }));
  return gruppe("Schichten", "zwilling", eintraege);
}

function personenDerSchicht(welt, sid) {
  if (!hat(welt, "weeks")) return ungelesen("Personen", "zwilling", "quelle_fehlt");
  const treffer = alleEinsaetze(welt.weeks).filter((e) => txt(e.sid) === txt(sid) || txt(e.id) === txt(sid));
  const namen = [...new Set(treffer.map((e) => txt(e.name)).filter(Boolean))];
  return gruppe("Personen", "zwilling", namen.length
    ? [eintrag("Eingeplante Personen", { namen, zahl: namen.length, ziel: { view: "plan", anker: "wochenplan.gitter" } })]
    : []);
}

// ------------------------------------------------------------
//  LES GROUPES ENCORE À BRANCHER (§2.4), NOMMÉS UN PAR UN.
//
//  Ils rendent `gelesen: false` avec `nicht_angeschlossen` — PAS
//  `quelle_fehlt` : l'écran qui les voit sait qu'il ne lui manque rien à
//  fournir, et que la dette est ici. Les nommer vaut mieux que les taire : le
//  §2.4 est une table, et une table dont il manque des lignes sans qu'on le
//  dise se lit comme une table complète.
// ------------------------------------------------------------
const NOCH_NICHT = Object.freeze({
  person: [
    ["Offene Leistungsnachweise", "kette"],
    ["Lohn des Monats", "radar"],
    ["Fahrzeug", "zwilling"],
    ["Unterkunft", "zwilling"],
    ["Fahrgemeinschaft", "zwilling"],
    ["Unterweisungen", "radar"],
    ["Anträge", "kette"],
    ["Lektionen", "erfahrung"],
  ],
  baustelle: [
    ["Auftrag & Machbarkeit", "vorschau"],
    ["Material", "zwilling"],
    ["Unterkünfte", "zwilling"],
    ["Leistungsnachweise je KW", "kette"],
    ["Marge", "radar"],
    ["Lektionen", "erfahrung"],
    ["Audit-Probe", "radar"],
  ],
  schicht: [
    ["Bestätigung", "kette"],
    ["Ruhezeit", "radar"],
    ["Material", "zwilling"],
    ["Unterkunft & Fahrt", "zwilling"],
    ["Leistungsnachweis", "kette"],
    ["Ist-Zeiten", "zwilling"],
  ],
});

const nochNicht = (art) => (NOCH_NICHT[art] || [])
  .map(([titel, dimension]) => ungelesen(titel, dimension, "nicht_angeschlossen"));

// ------------------------------------------------------------
//  LA PORTE.
// ------------------------------------------------------------
/** Tout ce qui est relié à un objet, groupe par groupe.
 *
 *  @param objekt `{ art:"person", name }` · `{ art:"baustelle", name }`
 *                · `{ art:"schicht", sid }`
 *  @param welt   le monde MESURÉ par l'écran appelant. Une clé absente rend
 *                son groupe `gelesen:false`, jamais un groupe vide.
 *  @param profil le profil dont on emprunte les droits pour lire la file.
 *  @returns `{ objekt, gruppen }` — et `gruppen` vaut `[]` seulement quand
 *           l'objet lui-même n'est pas reconnaissable.
 */
export function verbundenFuer(objekt, welt, { profil = null } = {}) {
  const art = txt(objekt && objekt.art);
  const name = txt(objekt && objekt.name);
  const sid = txt(objekt && objekt.sid);

  if (art === "person" && name) {
    return { objekt: { art, name }, gruppen: [
      schichtenDerPerson(welt, name),
      unterlagenDerPerson(welt, name),
      aufgabenZu(welt, profil, (e) => betrifftPerson(e, name)),
      ...nochNicht("person"),
    ] };
  }

  if (art === "baustelle" && name) {
    return { objekt: { art, name }, gruppen: [
      schichtenDerBaustelle(welt, name),
      personenDerBaustelle(welt, name),
      maengelDerBaustelle(welt, name),
      aufgabenZu(welt, profil, (e) => betrifftSchicht(e, { baustelle: name })),
      ...nochNicht("baustelle"),
    ] };
  }

  if (art === "schicht" && sid) {
    return { objekt: { art, sid }, gruppen: [
      personenDerSchicht(welt, sid),
      aufgabenZu(welt, profil, (e) => betrifftSchicht(e, { sid })),
      ...nochNicht("schicht"),
    ] };
  }

  // Un objet qu'on ne sait pas lire ne reçoit pas un volet vide : il reçoit
  // AUCUN groupe, et l'écran dit qu'il ne sait pas quoi montrer. Un volet vide
  // se lirait « rien n'est relié », ce qui est une affirmation.
  return { objekt: objekt && typeof objekt === "object" ? objekt : null, gruppen: [] };
}

/** Combien de groupes ont vraiment parlé — pour que l'écran puisse dire
 *  « 3 von 11 gelesen » sans recompter lui-même. */
export function verbundenStand(ergebnis) {
  const g = (ergebnis && ergebnis.gruppen) || [];
  const gelesen = g.filter((x) => x.gelesen).length;
  return { gesamt: g.length, gelesen, ungelesen: g.length - gelesen };
}
