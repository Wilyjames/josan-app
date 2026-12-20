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
import { geplanteSchicht } from "../woche.js"; import { weekEinsaetzeLage as weekEinsaetze } from "../weekEinsaetzeLage.js";   // fix:v2_lage_schnell3_1220 (AUS : weekEinsaetze de woche.js)
import { gleicherName, clean } from "../format.js";
import { entscheidungenFuer } from "../entscheidungen.js";
import { betrifftPerson, betrifftSchicht } from "../kompass.js";
import { fileGelesen } from "../../modules/koordination/sichten.js";
import { maPlanbar } from "../../modules/verwaltung/logic.js"; import { maIdVonName, maIdAusDocs } from "../../modules/verwaltung/medizinUrteil.js";
import { nkFuerProbe } from "../audit/nichtkonformitaeten.js";
import { lnWarteschlange, dossierMeta } from "../../modules/ln/dossier.js";
import { wochenStatus } from "../../modules/bestaetigung/logic.js";
import { lohnZeilenAus, lohnAnomalien } from "../../modules/lohn/pruefassistent.js"; import { lohnZeilenDerPerson } from "../../modules/lohn/zeilenDerPerson.js";
import { wasFehlt, idTeile } from "../../modules/zeitbefund/logic.js";
import { belegungAm } from "../../modules/unterkunft/logic.js";
import { fahrzeugFuerMitarbeiterAm, mitarbeiterFuerFahrzeugAm, tuevInfo } from "../../modules/fuhrpark/logic.js";
import { arbzgMessung, ARBZG_MINUTEN } from "../arbzg.js";
import { bestandJeBaustelle, DRAUSSEN_STATUS } from "../../modules/material/logic.js";
import { varianteText } from "../zwilling/variante.js";
import { antragOffen, statusInfo } from "../../modules/antraege/logic.js";
import { unterweisungStand } from "../unterweisung-stand.js";
import { maFahrtAm } from "../../modules/fahrgemeinschaft/logic.js";
import { DIMENSION_IDS } from "./dimensionen.js";
import { matNormalisieren, matAnzeige } from "../atws.js";
import { koepfeAm } from "../../modules/unterkunft/logic.js";
import { lehrenFuer, LEHRE_BEREICHE } from "../erfahrung/lehren.js"; import { lehreKontextFuerBaustelle } from "../../modules/erfahrung/verbundenLehren.js";   // PLAN SMART 12.11 · CH10 : le client du chantier juge ses leçons (AUS smart.erfahrung_verbunden = { kunde: null }, comme hier)
import { dayDate, isoDay, DAYS, berlinTag } from "../dates.js";

const txt = (v) => clean(v == null ? "" : String(v));

/** Les sept dimensions du concept (§2.5) — LE CATALOGUE, pas une copie.
 *
 *  07.10.2026 : ce fichier portait sa propre liste des sept mots, le temps que
 *  `lib/smart/dimensionen.js` arrive sur le socle. Il est là ; la liste locale
 *  est supprimée et remplacée par `DIMENSION_IDS`. Deux listes du même
 *  catalogue divergent au premier ajout — et c'est la huitième dimension, le
 *  jour où elle naîtra, qui aurait manqué ici sans que rien ne le dise.
 *
 *  Le nom reste exporté sous `VERBUNDEN_DIMENSIONEN` : c'est ce que le banc et
 *  le volet demandent déjà, et renommer pour renommer casserait deux fichiers
 *  pour rien. Ce qu'il rend, lui, n'est plus écrit ici. */
export const VERBUNDEN_DIMENSIONEN = DIMENSION_IDS;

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
// 07.10.2026 (Beifahrer du plan) : `weekEinsaetze` ne porte pas le `sid` de
// la Schicht (woche.js, F1 Z3), et le détail d'une Schicht ouvre ce volet
// avec CE sid-là. Sans le relire sur la case, les Personnes, la
// Bestätigung, le repos, le LN et le matériel d'une vraie Schicht disaient
// « Nichts verbunden » ou « nicht gelesen » : mesuré au navigateur sur
// Kaiserslautern Hbf. Tous les lecteurs d'une Schicht passent par ici.
function einsaetzeMitSid(w) {
  return weekEinsaetze(w).map((e) => {
    const D = w.blocks && w.blocks[e.block] && w.blocks[e.block].days && w.blocks[e.block].days[e.tag];
    return { ...e, sid: txt(e.sid) || txt(D && D.sid) };
  });
}

function alleEinsaetze(weeks) {
  const out = [];
  for (const w of weeks || []) {
    if (!w) continue;
    for (const e of einsaetzeMitSid(w)) out.push({ ...e, weekTag: w.tag, monday: w.monday });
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
    welt.jetzt ? new Date(welt.jetzt) : new Date(), welt.einstellungen || null,
    { maId: maIdVonName(welt.stammdaten, name) || maIdAusDocs(meine) });   // DROITS-FUITES B2 : la personne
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

// ------------------------------------------------------------
//  LES LEISTUNGSNACHWEISE — `lnWarteschlange`, la file que l'écran LN montre.
//
//  Elle rend un DOSSIER par Kasten (`lnDossier`), avec son `titel` (le
//  chantier), son `weekTag`, son `status` et son `empfaenger` — la personne à
//  qui le nachweis est demandé, choisie par `empfaengerDesDossiers` : le Sakra
//  de l'équipe, ou le premier si aucun n'est nommé. On ne refait pas ce choix
//  ici ; on lit `empfaenger.name`.
//
//  `dossierMeta` donne le mot de l'état — y compris pour un état INCONNU, où
//  elle dit « il n'en est rien conclu » plutôt que de le ranger ailleurs. On
//  reprend son `label` tel quel : un second libellé divergerait de l'écran LN.
//
//  CE QUI N'EST PAS « OUVERT » : ce que `zaehltAlsErledigt` marque comme clos.
//  C'est la file elle-même qui en décide, pas une liste écrite ici.
// ------------------------------------------------------------
function lnDossiers(welt) {
  if (!hat(welt, "weeks") || !hat(welt, "lnState")) return null;
  return lnWarteschlange(welt.weeks, welt.lnState,
    welt.stammdaten ? { stammdaten: welt.stammdaten } : {});
}

function lnEintraege(dossiers) {
  const jeStatus = new Map();
  for (const d of dossiers) {
    const meta = dossierMeta(d && d.status);
    if (meta.zaehltAlsErledigt) continue;      // clos : ce n'est plus « ouvert »
    const wort = txt(meta.label) || "Unbekannter Status";
    jeStatus.set(wort, (jeStatus.get(wort) || 0) + 1);
  }
  return [...jeStatus.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([label, n]) => eintrag("Leistungsnachweise in diesem Zustand", {
      namen: [label], zahl: n, ziel: { view: "ln", anker: "ln.warteschlange" },
    }));
}

function lnDerPerson(welt, name) {
  const alle = lnDossiers(welt);
  if (alle == null) return ungelesen("Offene Leistungsnachweise", "kette", "quelle_fehlt");
  const meine = alle.filter((d) => d && d.empfaenger && gleicherName(d.empfaenger.name, name));
  return gruppe("Offene Leistungsnachweise", "kette", lnEintraege(meine));
}

function lnDerBaustelle(welt, name) {
  const alle = lnDossiers(welt);
  if (alle == null) return ungelesen("Leistungsnachweise je KW", "kette", "quelle_fehlt");
  const dort = alle.filter((d) => txt(d && d.titel).toLowerCase() === txt(name).toLowerCase());
  // Par KW, comme le demande le §2.4 : « ses LN par KW et leur état ».
  const eintraege = dort
    .filter((d) => !dossierMeta(d && d.status).zaehltAlsErledigt)
    .sort((a, b) => txt(a.weekTag).localeCompare(txt(b.weekTag)))
    .map((d) => eintrag("Leistungsnachweis dieser Woche", {
      namen: [txt(d.weekTag), txt(dossierMeta(d.status).label)].filter(Boolean),
      ziel: { view: "ln", anker: "ln.warteschlange" },
    }));
  return gruppe("Leistungsnachweise je KW", "kette", eintraege);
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
  //  BUGS-947/S084-5 — « Schichten an diesem Tag », SANS LE JOUR. Le compte
  //  est bien fait par semaine ET par jour, mais la ligne ne portait que la
  //  semaine : les cinq jours d'une même semaine donnaient cinq lignes
  //  IDENTIQUES, et personne ne pouvait dire laquelle était laquelle. Le jour
  //  voyage donc avec (son nom, déjà traduit dans la maison), et le tri range
  //  la semaine puis le jour par son NUMÉRO — « 10 » suivait « 1 » dans un
  //  tri de texte.
  const eintraege = [...jeTag.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }))
    .map(([k, n]) => {
      const [woche, tag] = k.split("|");
      return eintrag("Schichten an diesem Tag", {
        namen: [woche, DAYS[Number(tag)] || null].filter(Boolean),
        zahl: n, ziel: { view: "plan", anker: "wochenplan.gitter" },
      });
    });
  return gruppe("Schichten", "zwilling", eintraege);
}

/** Les Einsätze d'une Schicht, par son `sid` ou par l'identifiant du plan. */
const einsaetzeDerSchicht = (welt, sid) => alleEinsaetze(welt.weeks)
  .filter((e) => txt(e.sid) === txt(sid) || txt(e.id) === txt(sid));

function personenDerSchicht(welt, sid) {
  if (!hat(welt, "weeks")) return ungelesen("Personen", "zwilling", "quelle_fehlt");
  const namen = [...new Set(einsaetzeDerSchicht(welt, sid).map((e) => txt(e.name)).filter(Boolean))];
  return gruppe("Personen", "zwilling", namen.length
    ? [eintrag("Eingeplante Personen", { namen, zahl: namen.length, ziel: { view: "plan", anker: "wochenplan.gitter" } })]
    : []);
}

// ------------------------------------------------------------
//  LA BESTÄTIGUNG D'UNE SCHICHT — `wochenStatus`, le tri-état de la maison.
//
//  Elle rend une carte `e.id → { st }`, avec exactement la même lecture de
//  `conf` et `conf2` que les écrans de confirmation. On ne juge rien ici : on
//  lit son `st`.
//
//  ET LE NOM EST CELUI DE « ABGERECHNET ALS » (clause 376, Wortlaut 376 :
//  « c est le nom de abgerechnet als qui va au chantier »). `weekEinsaetze`
//  pose déjà `e.name` à la personne EFFECTIVE via `effektiveZelle` ; on le lit
//  tel quel. Reconstruire la règle ici donnerait un troisième juge du même nom,
//  et c'est exactement ce que la clause interdit.
// ------------------------------------------------------------
function bestaetigungDerSchicht(welt, sid) {
  if (!hat(welt, "weeks")) return ungelesen("Bestätigung", "kette", "quelle_fehlt");
  // `conf` et `conf2` sont les deux magasins du tri-état. Sans eux,
  // `wochenStatus` répondrait « offen » pour tout le monde — un verdict
  // fabriqué, pas une lecture. On exige donc qu'ils soient dans le monde.
  if (!hat(welt, "conf2")) return ungelesen("Bestätigung", "kette", "quelle_fehlt");
  const eintraege = [];
  for (const w of welt.weeks || []) {
    if (!w) continue;
    const karte = wochenStatus(w, welt.conf || {}, welt.conf2);
    for (const e of einsaetzeMitSid(w)) {
      if (txt(e.sid) !== txt(sid) && txt(e.id) !== txt(sid)) continue;
      const st = (karte.get(e.id) || {}).st || "offen";
      eintraege.push(eintrag("Antwort des Mitarbeiters", {
        namen: [txt(e.name), st].filter(Boolean),
        ziel: { view: "unbest", anker: "bestaetigung.board" },
      }));
    }
  }
  return gruppe("Bestätigung", "kette", eintraege);
}

// ------------------------------------------------------------
//  LE LOHN DU MOIS ET SES ÉCARTS — `lohnAnomalien`, le Prüfassistent.
//
//  Ses anomalies portent `{ maId, name, typ, schwere, text, ziel }`, et leur
//  `text` contient des NOMBRES (« 3 Schichten ohne Bestätigung »). On ne le
//  reprend donc PAS comme clé : la clé est le `typ`, qui est court et stable,
//  et le texte complet voyage dans `namen` — c'est précisément la règle
//  « une phrase qui porte un nombre n'est pas une clé ».
//
//  Les LIGNES viennent de l'écran : `lohnZeilenAus` demande le résultat d'un
//  calcul de paie (`res`), les avances et les retenues carburant, que seul
//  l'écran du Lohn possède. On les lit du monde, on ne les refabrique pas.
//
//  ============================================================
//  07.10.2026 — DEUX SOURCES, DEUX GARDES, ET UN `|| []` QUI MENTAIT.
//
//  La première version écrivait `welt.kraftstoffAbzuege || []`. Personne
//  n'écrit ce champ : NULLE PART dans la maison. La liste des retenues était
//  donc toujours vide, la règle ⑧ du Prüfassistent (« la retenue carburant en
//  attente est invisible ») ne pouvait rien trouver, et le groupe concluait
//  « Keine Abweichung im Lohn ». Un calme FAUX, produit par le repli lui-même,
//  et c'est exactement le garde-fou qui cache le manque. Le banc
//  `audit-gesten-und-gardes` ③ l'a nommé par son fichier et sa ligne.
//
//  LE NOM VIENT DE SON PRODUCTEUR, pas de moi : ces objets sont les Lohnabzüge
//  de `modules/kraftstoff` (`useLohnabzuege().offen`), ce que `LohnBereich`
//  passe au Prüfassistent. Le monde les porte donc sous `lohnabzuege`.
//
//  ET AUCUN ÉCRAN NE LES DONNE ENCORE. Le groupe dit alors « cette source ne
//  m'a pas été donnée », ce qui est vrai, visible, et réparable par une ligne
//  chez l'hôte. Il ne dit pas « rien à signaler », ce qui serait faux et
//  invisible. Une source absente et un zéro ne disent pas la même chose.
// ------------------------------------------------------------
function lohnDerPerson(welt, name) {
  if (!hat(welt, "lohnRes")) return ungelesen("Lohn des Monats", "radar", "quelle_fehlt");
  if (!hat(welt, "lohnabzuege")) return ungelesen("Lohn des Monats", "radar", "quelle_fehlt");
  const zeilen = lohnZeilenAus({
    res: welt.lohnRes,
    vorschuesse: hat(welt, "vorschuesse") ? welt.vorschuesse : [],
    kraftstoff: welt.lohnabzuege,
    statusMap: hat(welt, "statusMap") ? welt.statusMap : null,
    sd: hat(welt, "stammdaten") ? welt.stammdaten : null,
  });
  const meine = lohnZeilenDerPerson(zeilen, (n) => gleicherName(n, name));   // 17.11.2026 (M6) : mit der Meldung « abgelehnt / geändert, aber Istzeit freigegeben » dieser Person
  const anomalien = lohnAnomalien(meine, welt.lohnRegeln || null, c3oxPaieTag(welt.jetzt) || null)   // M9 c3ox-paie (30.11) : le JOUR DE BERLIN de `jetzt`, comme PruefassistentPanel et LohnBereich (heuteIso) (hier : l'instant brut, comparé au jour d'une Schicht — une Schicht du jour passait « in der Zukunft » entre 00:00 et 01:00/02:00)
    .filter((a) => gleicherName(a.name, name));
  const eintraege = anomalien.map((a) => eintrag(txt(a.typ) || "Abweichung", {
    namen: [txt(a.text)].filter(Boolean),
    ziel: { view: "lohn", anker: "lohn.pruefassistent" },
  }));
  if (!eintraege.length && meine.length) {
    eintraege.push(eintrag("Keine Abweichung im Lohn",
      { ziel: { view: "lohn", anker: "lohn.pruefassistent" } }));
  }
  return gruppe("Lohn des Monats", "radar", eintraege);
}

// ------------------------------------------------------------
//  LES IST-ZEITEN — `wasFehlt`, le juge du Zeitbefund (clause 226).
//
//  Le magasin est une CARTE `id → befund`, dont la clé porte la personne
//  (`zeitbefundId`, relue par `idTeile`). On ne redécoupe pas la clé à la
//  main : `idTeile` existe pour ça, « et pour ne pas se tromper sur le `|`
//  d'un nom qui en contiendrait un ».
// ------------------------------------------------------------
function istZeitenVon(welt, trifft) {
  if (!hat(welt, "zeitbefunde")) return ungelesen("Ist-Zeiten", "zwilling", "quelle_fehlt");
  const jeManko = new Map();
  for (const [id, zb] of Object.entries(welt.zeitbefunde || {})) {
    const teile = idTeile(id);
    if (!teile || !trifft(teile, zb)) continue;
    for (const m of wasFehlt(zb)) jeManko.set(m, (jeManko.get(m) || 0) + 1);
  }
  const eintraege = [...jeManko.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([manko, n]) => eintrag("Zeitbefund unvollständig", {
      namen: [manko], zahl: n, ziel: { view: "plan", anker: "wochenplan.gitter" },
    }));
  return gruppe("Ist-Zeiten", "zwilling", eintraege);
}

// ------------------------------------------------------------
//  LE LOGEMENT ET LE VÉHICULE — deux lecteurs maison, à une DATE.
//
//  `belegungAm(u, datum)` et `fahrzeugFuerMitarbeiterAm(zuordnungen, maId,
//  datum)` répondent tous deux « à ce jour-là », jamais « en général ». La
//  date vient donc du monde (`jetzt`) : la deviner ici rendrait le volet
//  dépendant de l'heure à laquelle on le regarde, et deux lectures du même
//  dossier diraient deux choses.
// ------------------------------------------------------------
function unterkunftDerPerson(welt, name) {
  if (!hat(welt, "unterkuenfte") || !hat(welt, "jetzt")) {
    return ungelesen("Unterkunft", "zwilling", "quelle_fehlt");
  }
  const tag = c3oxPaieTag(welt.jetzt);   // M9 c3ox-paie (30.11) : le JOUR DE BERLIN de `jetzt` (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00)
  const eintraege = [];
  for (const u of welt.unterkuenfte || []) {
    for (const b of belegungAm(u, tag)) {
      if (!gleicherName(b && b.name, name)) continue;
      eintraege.push(eintrag("Untergebracht", {
        namen: [txt(u && (u.name || u.titel || u.id)), txt(b && b.bett)].filter(Boolean),
        ziel: { view: "unterkunft", anker: "unterkunft.haeuser" },
      }));
    }
  }
  return gruppe("Unterkunft", "zwilling", eintraege);
}

function fahrzeugDerPerson(welt, name) {
  if (!hat(welt, "fzZuordnungen") || !hat(welt, "stammdaten") || !hat(welt, "jetzt")) {
    return ungelesen("Fahrzeug", "zwilling", "quelle_fehlt");
  }
  // `fahrzeugFuerMitarbeiterAm` juge par IDENTIFIANT, pas par nom : on passe
  // donc par la fiche. Sans fiche, on ne devine pas — le groupe reste lu, et
  // simplement vide pour cet homme.
  const ma = ((welt.stammdaten && welt.stammdaten.mitarbeiter) || [])
    .find((m) => m && gleicherName(m.name, name));
  const id = ma && ma.id
    ? fahrzeugFuerMitarbeiterAm(welt.fzZuordnungen, ma.id, c3oxPaieTag(welt.jetzt))   // M9 c3ox-paie (30.11) : le JOUR DE BERLIN de `jetzt` (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00)
    : null;
  const fz = id ? (welt.fahrzeuge || []).find((f) => f && f.id === id) : null;
  const eintraege = id
    ? [eintrag("Fahrzeug zugeordnet", {
      namen: [txt(fz && (fz.kennzeichen || fz.name)) || txt(id)],
      ziel: { view: "fzzuord", anker: "fuhrpark.zuordnung" },
    })]
    : [];
  return gruppe("Fahrzeug", "zwilling", eintraege);
}

// ------------------------------------------------------------
//  LE REPOS AVANT ET APRÈS — `arbzgMessung`, la même que le Planungsassistent.
//
//  Elle rend `{ gemessen, jeTag, ruheLuecken }`, et son `gemessen: false` dit
//  une chose précise, écrite chez elle : « un objet sans `blocks` n'est pas
//  une semaine vide, c'est une semaine qu'on n'a pas lue ». On le recopie tel
//  quel en `gelesen: false` — confondre les deux ferait dire au volet que
//  personne n'est concerné par la loi, sur un magasin illisible.
//
//  LE SEUIL VIENT DE SA SOURCE (`ARBZG_MINUTEN.ruhe`), jamais d'un nombre
//  écrit ici : un banc qui garde un chiffre périmé est un banc qui ment le
//  jour où la loi change.
// ------------------------------------------------------------
//  BUGS-947/S084-6 — LE REPOS DE CETTE SCHICHT, PAS CELUI DE TOUTE LA SEMAINE.
//  `arbzgMessung` mesure la SEMAINE d'une personne : tous les creux y sont, y
//  compris ceux de ses autres vacations. Le volet les versait tous dans le
//  dossier de CETTE Schicht — un repos trop court du jeudi s'affichait sous la
//  Schicht du lundi — et, quand deux Einsätze de la même personne portaient le
//  même `sid` (une vacation coupée en deux cellules), la mesure était refaite
//  et les MÊMES creux poussés deux fois : « Ruhezeit unter der Grenze » en
//  double, avec les mêmes minutes.
//
//  Un creux porte le jour de la vacation qui le SUIT (arbzg.js l.155 :
//  `{ tag: seg[i].tag, minuten }`). On ne garde donc que les creux du jour de
//  cette Schicht : c'est le repos qui la précède, celui que la loi attache à
//  elle. Le repos qui la SUIT paraît sous la vacation suivante, qu'il précède —
//  chaque creux est nommé une fois, sous la Schicht qu'il retient.
//  À ROUTER (hors de mon lot) : tant que `ruheLuecken` ne porte que le jour de
//  la vacation d'arrivée, on ne peut pas désigner le creux par ses DEUX bords ;
//  l'enrichir appartient à src/lib/arbzg.js (lots L03/L04).
function ruhezeitDerSchicht(welt, sid) {
  if (!hat(welt, "weeks")) return ungelesen("Ruhezeit", "radar", "quelle_fehlt");
  const eintraege = [];
  const schon = new Set();
  let gemessen = false;
  for (const w of welt.weeks || []) {
    if (!w) continue;
    const treffer = einsaetzeMitSid(w).filter((e) => txt(e.sid) === txt(sid) || txt(e.id) === txt(sid));
    for (const e of treffer) {
      const m = arbzgMessung(w, e.name);
      if (!m.gemessen) continue;
      gemessen = true;
      for (const l of m.ruheLuecken || []) {
        if (l.minuten >= ARBZG_MINUTEN.ruhe) continue;   // la loi est tenue
        if (String(l.tag) !== String(e.tag)) continue;    // un creux d'un autre jour
        const schluessel = `${txt(w.tag)}|${txt(e.name)}|${l.tag}|${l.minuten}`;
        if (schon.has(schluessel)) continue;
        schon.add(schluessel);
        eintraege.push(eintrag("Ruhezeit unter der Grenze", {
          namen: [txt(e.name)], zahl: l.minuten,
          ziel: { view: "plan", anker: "wochenplan.gitter" },
        }));
      }
    }
  }
  // Aucune mesure n'a abouti : la semaine n'a pas été lue, et on ne dit pas
  // « tout va bien ».
  if (!gemessen) return ungelesen("Ruhezeit", "radar", "quelle_fehlt");
  return gruppe("Ruhezeit", "radar", eintraege);
}

// ------------------------------------------------------------
//  LE LEISTUNGSNACHWEIS D'UNE SCHICHT — le dossier de SON Kasten.
//
//  Un dossier appartient à un Kasten (`weekTag` + `bi`), pas à une personne :
//  on retrouve donc le Kasten de la Schicht par l'Einsatz (`e.weekTag`,
//  `e.block`) et on prend le dossier qui porte les deux. Chercher par le titre
//  du chantier rapprocherait deux Kästen homonymes de deux semaines.
// ------------------------------------------------------------
function lnDerSchicht(welt, sid) {
  const alle = lnDossiers(welt);
  if (alle == null) return ungelesen("Leistungsnachweis", "kette", "quelle_fehlt");
  const kaesten = new Set();
  for (const w of welt.weeks || []) {
    if (!w) continue;
    for (const e of einsaetzeMitSid(w)) {
      if (txt(e.sid) !== txt(sid) && txt(e.id) !== txt(sid)) continue;
      kaesten.add(`${txt(e.weekTag)}|${e.block}`);
    }
  }
  const eintraege = alle
    .filter((d) => kaesten.has(`${txt(d.weekTag)}|${d.bi}`))
    .map((d) => eintrag("Leistungsnachweis dieser Schicht", {
      namen: [txt(dossierMeta(d.status).label), txt(d.titel)].filter(Boolean),
      ziel: { view: "ln", anker: "ln.warteschlange" },
    }));
  return gruppe("Leistungsnachweis", "kette", eintraege);
}

// ------------------------------------------------------------
//  LE MATÉRIEL SORTI SUR UN CHANTIER — `bestandJeBaustelle`, la dernière
//  écriture par article et par chantier.
//
//  Elle rend UNE ligne par couple `baustelle|article` : la plus récente, celle
//  qui dit l'état d'aujourd'hui. On ne replie pas l'historique nous-mêmes —
//  additionner les mouvements donnerait un stock qui n'est celui de personne.
//  Ce qui est « dehors » est ce que `DRAUSSEN_STATUS` nomme, jamais une liste
//  écrite ici.
// ------------------------------------------------------------
function materialDerBaustelle(welt, name) {
  if (!hat(welt, "materialVerlauf")) return ungelesen("Material", "zwilling", "quelle_fehlt");
  const dort = bestandJeBaustelle(welt.materialVerlauf)
    .filter((v) => txt(v && v.baustelle).toLowerCase() === txt(name).toLowerCase());
  const eintraege = dort
    .filter((v) => DRAUSSEN_STATUS.includes(txt(v && v.status)))
    .map((v) => eintrag("Material draußen", {
      namen: [txt(v.name), txt(v.status)].filter(Boolean),
      zahl: Number.isFinite(+v.menge) ? +v.menge : null,
      ziel: { view: "material", anker: "material.bestand" },
    }));
  return gruppe("Material", "zwilling", eintraege);
}

// ------------------------------------------------------------
//  L'AUFTRAG ET SA MACHBARKEIT — LES VARIANTES DÉJÀ CALCULÉES, RIEN DE PLUS.
//
//  `machbarkeit()` est une SIMULATION : elle demande le plan, les fiches, les
//  disponibilités, les demandes, les documents, le matériel, les logements et
//  les prix, et elle juge. La rejouer ici donnerait un second verdict sur la
//  même question — et le jour où les deux divergeraient, personne ne saurait
//  lequel croire. Le volet lit donc ce qui a été DÉCIDÉ : les variantes rangées
//  au projet (`varianteSchnappschuss`), avec leur option, leur état et leurs
//  sources manquantes. C'est aussi ce que la consigne demande, mot pour mot :
//  « en lecture des variantes seulement ».
//
//  `fehlendeQuellen` de la variante ENTRE dans la liste : une variante calculée
//  sur des sources incomplètes le dit elle-même, et le taire ferait passer une
//  simulation partielle pour un verdict.
// ------------------------------------------------------------
function auftragDerBaustelle(welt, name) {
  if (!hat(welt, "varianten")) return ungelesen("Auftrag & Machbarkeit", "vorschau", "quelle_fehlt");
  const meine = (welt.varianten || []).filter((v) => v
    && txt((v.anfrage && v.anfrage.baustelle) || v.baustelle).toLowerCase() === txt(name).toLowerCase());
  const eintraege = [];
  for (const v of meine) {
    const wort = varianteText(v);
    eintraege.push(eintrag("Variante erfasst", {
      namen: [txt(wort), txt(v.status)].filter(Boolean),
      ziel: { view: "projekte", anker: "projekte.varianten" },
    }));
    const fehlt = (v.schnappschuss && v.schnappschuss.fehlendeQuellen) || v.fehlendeQuellen || [];
    for (const q of fehlt) {
      eintraege.push(eintrag("Quelle fehlte bei der Simulation", {
        namen: [txt(wort), txt(q)].filter(Boolean),
        ziel: { view: "projekte", anker: "projekte.varianten" },
      }));
    }
  }
  return gruppe("Auftrag & Machbarkeit", "vorschau", eintraege);
}

// ------------------------------------------------------------
//  LES ANTRÄGE — `antragOffen`, et surtout PAS une liste de statuts.
//
//  La consigne disait « eingereicht et in_pruefung ». Ces deux-là n'existent
//  pas : les statuts sont `beantragt`, `kollege`, `pruefung`, `rueckfrage`,
//  `genehmigt`, `abgelehnt`, `abgezogen`, `umgesetzt`, `entfallen` — et le
//  juge est `antragOffen`, qui renverse la question (ce qui est CLOS se nomme,
//  le reste est ouvert). Son commentaire dit pourquoi, et il a coûté un défaut
//  mesuré en production : un panneau qui portait sa propre liste en dur
//  affichait « 0 offen » alors que deux demandes attendaient un geste, parce
//  qu'il lui manquait `kollege` et `genehmigt` — un Tausch approuvé attend
//  encore son inscription au plan. Écrire une liste ici referait exactement
//  cette faute, un écran plus loin.
//
//  Le MOT de l'état vient de `statusInfo`, pour que le volet et le panneau des
//  Anträge disent la même chose.
// ------------------------------------------------------------
function antraegeDerPerson(welt, name) {
  if (!hat(welt, "antraege")) return ungelesen("Anträge", "kette", "quelle_fehlt");
  const meine = (welt.antraege || [])
    .filter((a) => a && gleicherName(a.name, name) && antragOffen(a.status));
  const eintraege = meine.map((a) => eintrag("Antrag offen", {
    namen: [txt(a.typ), txt(statusInfo(txt(a.status)).label)].filter(Boolean),
    ziel: { view: "antr", anker: "antraege.liste" },
  }));
  return gruppe("Anträge", "kette", eintraege);
}

// ------------------------------------------------------------
//  LES UNTERWEISUNGEN — `unterweisungStand`, qui distingue QUATRE états.
//
//  `ohne_ablauf` n'est PAS « expirée » : son commentaire le dit en toutes
//  lettres — « confondre les deux condamnerait une Unterweisung permanente ».
//  Le volet garde les quatre et n'en fabrique aucun : il montre ce qui n'est
//  pas `gueltig`, chacun sous son propre nom.
// ------------------------------------------------------------
function unterweisungenDerPerson(welt, name) {
  if (!hat(welt, "unterweisungen")) return ungelesen("Unterweisungen", "radar", "quelle_fehlt");
  const heute = txt(welt.jetzt) ? new Date(txt(welt.jetzt)) : new Date();
  const eintraege = [];
  for (const u of welt.unterweisungen || []) {
    if (!u || !gleicherName(u.maName || u.name, name)) continue;
    const { stand, tage } = unterweisungStand(u.ablaufAm, heute);
    if (stand === "gueltig") continue;
    eintraege.push(eintrag("Unterweisung zu prüfen", {
      namen: [txt(u.titel || u.thema || u.id), stand].filter(Boolean),
      zahl: Number.isFinite(tage) ? tage : null,
      ziel: { view: "schulungen", anker: "schulungen.liste" },
    }));
  }
  return gruppe("Unterweisungen", "radar", eintraege);
}

// ------------------------------------------------------------
//  LA FAHRGEMEINSCHAFT — `maFahrtAm`, qui dit AUSSI le rôle.
//
//  Elle rend `{ fahrt, rolle }` : conducteur ou passager. Les deux ne se
//  valent pas — l'un répond du véhicule et du carburant, l'autre non (clause
//  269 : « le carburant appartient à la voiture, pas au passager »). Le volet
//  garde donc le rôle à côté du trajet, et ne le réduit pas à « il voyage ».
//
//  UN JOUR À LA FOIS, parce que `maFahrtAm` demande une date : on parcourt les
//  jours où la personne est PRÉVUE au plan, pas un calendrier inventé.
// ------------------------------------------------------------
function fahrgemeinschaftDerPerson(welt, name) {
  if (!hat(welt, "fahrten") || !hat(welt, "weeks")) {
    return ungelesen("Fahrgemeinschaft", "zwilling", "quelle_fehlt");
  }
  const tage = new Set();
  for (const e of alleEinsaetze(welt.weeks)) {
    if (!gleicherName(e.name, name) || !geplanteSchicht(e)) continue;
    const d = dayDate(e.monday, e.tag);
    if (d) tage.add(isoDay(d));
  }
  const eintraege = [];
  for (const tag of [...tage].sort()) {
    const treffer = maFahrtAm(welt.fahrten, name, tag);
    if (!treffer) continue;
    eintraege.push(eintrag("Fahrt an diesem Tag", {
      namen: [tag, txt(treffer.rolle), txt(treffer.fahrt && treffer.fahrt.baustelle)].filter(Boolean),
      ziel: { view: "fahrgemeinschaft", anker: "fahrgemeinschaft.fahrten" },
    }));
  }
  return gruppe("Fahrgemeinschaft", "zwilling", eintraege);
}

// ------------------------------------------------------------
//  LE LOGEMENT ET LE TRAJET D'UNE SCHICHT — les deux lecteurs déjà employés,
//  au JOUR de la Schicht.
//
//  Ce groupe ne répond pas « pour la personne » mais « pour cette vacation » :
//  il parcourt donc les hommes de la Schicht, et lit pour CHACUN le logement
//  occupé cette nuit-là et le trajet de ce jour-là. Deux lectures déjà écrites
//  plus haut, appliquées à une autre question — pas un troisième calcul.
// ------------------------------------------------------------
function unterkunftUndFahrtDerSchicht(welt, sid) {
  if (!hat(welt, "weeks")) return ungelesen("Unterkunft & Fahrt", "zwilling", "quelle_fehlt");
  if (!hat(welt, "unterkuenfte") && !hat(welt, "fahrten")) {
    return ungelesen("Unterkunft & Fahrt", "zwilling", "quelle_fehlt");
  }
  const eintraege = [];
  for (const e of einsaetzeDerSchicht(welt, sid)) {
    const d = dayDate(e.monday, e.tag);
    const tag = d ? isoDay(d) : "";
    if (!tag) continue;
    if (hat(welt, "unterkuenfte")) {
      for (const u of welt.unterkuenfte || []) {
        for (const b of belegungAm(u, tag)) {
          if (!gleicherName(b && b.name, e.name)) continue;
          eintraege.push(eintrag("Untergebracht", {
            namen: [txt(e.name), txt(u && (u.name || u.titel || u.id))].filter(Boolean),
            ziel: { view: "unterkunft", anker: "unterkunft.haeuser" },
          }));
        }
      }
    }
    if (hat(welt, "fahrten")) {
      const f = maFahrtAm(welt.fahrten, e.name, tag);
      if (f) {
        eintraege.push(eintrag("Fahrt an diesem Tag", {
          namen: [txt(e.name), txt(f.rolle)].filter(Boolean),
          ziel: { view: "fahrgemeinschaft", anker: "fahrgemeinschaft.fahrten" },
        }));
      }
    }
  }
  return gruppe("Unterkunft & Fahrt", "zwilling", eintraege);
}

// ------------------------------------------------------------
//  LE MATÉRIEL D'UNE SCHICHT — CE QUE LE PLAN PRÉVOIT CE JOUR-LÀ.
//
//  Le matériel d'un Kasten est daté (`mat[].tag`) : c'est la même lecture que
//  le message envoyé au Mitarbeiter (`planNachricht` : « 🧰 Material »), et
//  c'est elle qu'il faut, pas le stock du module Material — ce dernier dit ce
//  qui est DEHORS sur le chantier, le plan dit ce qui est ATTENDU ce jour-là.
//  Les deux questions sont différentes, et le volet les garde séparées : le
//  groupe « Material » de la Baustelle lit le stock, celui de la Schicht lit
//  le plan.
//
//  `matAnzeige` compose le libellé (« 130 m · 4 Box ») — une quantité absente
//  ne s'y écrit pas « 0 » et des Box absentes ne s'écrivent pas du tout.
// ------------------------------------------------------------
function materialDerSchicht(welt, sid) {
  if (!hat(welt, "weeks")) return ungelesen("Material", "zwilling", "quelle_fehlt");
  const eintraege = [];
  for (const w of welt.weeks || []) {
    if (!w) continue;
    for (const e of einsaetzeMitSid(w)) {
      if (txt(e.sid) !== txt(sid) && txt(e.id) !== txt(sid)) continue;
      const blk = (w.blocks || [])[e.block] || {};
      for (const m of blk.mat || []) {
        if (+m.tag !== e.tag) continue;
        eintraege.push(eintrag("Material für diesen Tag", {
          namen: [txt(m.name), matAnzeige(matNormalisieren(m)), txt(m.standort)].filter(Boolean),
          ziel: { view: "material", anker: "material.bestand" },
        }));
      }
    }
  }
  return gruppe("Material", "zwilling", eintraege);
}

// ------------------------------------------------------------
//  LES LOGEMENTS D'UN CHANTIER — `unterkunftFuerBaustelle` rend CELUI QUI A
//  ENCORE DE LA PLACE, pas la liste.
//
//  C'est sa question à elle, et elle est utile ailleurs. Ici on veut TOUS les
//  logements rattachés au chantier, avec leur occupation du jour : on filtre
//  donc sur `u.baustelle` et on compte par `koepfeAm`, la fonction que la
//  première emploie elle-même. On ne recompte pas les têtes à la main — cette
//  règle connaît les Zuordnungen et le maximum entre prévu et réel.
// ------------------------------------------------------------
function unterkuenfteDerBaustelle(welt, name) {
  if (!hat(welt, "unterkuenfte") || !hat(welt, "jetzt")) {
    return ungelesen("Unterkünfte", "zwilling", "quelle_fehlt");
  }
  const tag = c3oxPaieTag(welt.jetzt);   // M9 c3ox-paie (30.11) : le JOUR DE BERLIN de `jetzt` (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00)
  const ziel = txt(name).toLowerCase();
  const eintraege = (welt.unterkuenfte || [])
    .filter((u) => txt(u && u.baustelle).toLowerCase() === ziel)
    .map((u) => eintrag("Unterkunft dieser Baustelle", {
      namen: [txt(u.name || u.titel || u.id)].filter(Boolean),
      zahl: koepfeAm(u, tag, welt.unterkunftZuordnungen || null),
      ziel: { view: "unterkunft", anker: "unterkunft.haeuser" },
    }));
  return gruppe("Unterkünfte", "zwilling", eintraege);
}

// ------------------------------------------------------------
//  LA MARGE — LA LIGNE DÉJÀ CALCULÉE, JAMAIS RECALCULÉE.
//
//  Même refus que pour la Machbarkeit, et pour la même raison.
//  `rentabilitaetJeBaustelle` demande les Einsätze, la paie dépliée par
//  Lohnart, le carburant, les recettes, les positions de coût, les décisions
//  de rattachement, le matériel valorisé, la période et les réglages — puis
//  elle JUGE. La rejouer ici donnerait un second chiffre sur la même
//  question, et deux écrans annonceraient deux marges pour le même chantier.
//
//  L'écran de la Statistik met son résultat dans le monde ; le volet y prend
//  la LIGNE de ce chantier et recopie ses postes. Il n'additionne rien : les
//  euros sont déjà arrondis comme la paie les arrondit (décision 4 du 05.09),
//  et refaire la somme ici les ferait diverger d'un centime, ce qui suffit à
//  faire douter des deux.
// ------------------------------------------------------------
function margeDerBaustelle(welt, name) {
  if (!hat(welt, "rentabilitaet")) return ungelesen("Marge", "radar", "quelle_fehlt");
  const zeilen = (welt.rentabilitaet && welt.rentabilitaet.zeilen) || welt.rentabilitaet || [];
  const zeile = (Array.isArray(zeilen) ? zeilen : [])
    .find((z) => txt(z && z.baustelle).toLowerCase() === txt(name).toLowerCase());
  if (!zeile) return gruppe("Marge", "radar", []);
  const posten = [["Lohn", zeile.lohn], ["Kraftstoff", zeile.kraftstoff],
    ["Material", zeile.material], ["Unterkunft", zeile.unterkunft], ["Kfz", zeile.kfz], ["Pauschal-Umlage", zeile.pauschalUmlage]];   // 27.10.2026 : « sépare le Kfz »
  const eintraege = posten
    .filter(([, wert]) => Number.isFinite(+wert))
    .map(([posten_, wert]) => eintrag("Kostenposten", {
      namen: [posten_], zahl: +wert,
      ziel: { view: "rentab", anker: "statistik.rentabilitaet" },
    }));
  if (Number.isFinite(+zeile.gewinn)) {
    eintraege.unshift(eintrag("Ergebnis der Baustelle", {
      namen: [txt(zeile.kunde)].filter(Boolean), zahl: +zeile.gewinn,
      ziel: { view: "rentab", anker: "statistik.rentabilitaet" },
    }));
  }
  return gruppe("Marge", "radar", eintraege);
}

// ------------------------------------------------------------
//  LES LEÇONS — `lehrenFuer`, ET SES TROIS SORTIES, QUI NE SE RÉDUISENT PAS.
//
//  Elle rend `{ treffen, unklar, geschlossen }`, et la distinction EST la
//  règle, écrite chez elle :
//   · `treffen`     — rien ne contredit, tout ce qui compte est connu ;
//   · `unklar`      — rien ne contredit, mais un champ de la portée est
//                     INCONNU ici. « La cacher serait le garde-fou qui cache
//                     le manque ; la montrer comme valable serait un inconnu
//                     montré comme un fait. » Elle entre donc, AVEC le nom du
//                     champ qui manque ;
//   · `geschlossen` — close, rangée à part, jamais remontée comme valable.
//  N'en montrer que `treffen` ferait disparaître précisément les leçons dont
//  on ne sait pas si elles s'appliquent — celles qu'il faut lire.
//
//  `lehren == null` rend `null` : le magasin n'a pas été lu, et cela se dit
//  « nicht gelesen », pas « aucune leçon ».
//
//  TROIS DOMAINES (`LEHRE_BEREICHE`), parcourus tous les trois, et chacun
//  mène à SON écran : une leçon de logement ne doit ni manquer parce que le
//  volet n'aurait lu que les Leistungsnachweise, ni renvoyer au mauvais écran.
// ------------------------------------------------------------
const LEHRE_ZIEL = Object.freeze({ ln: "ln", unterkunft: "unterkunft", material: "material" });

function lektionenFuer(welt, kontext) {
  if (!hat(welt, "lehren")) return ungelesen("Lektionen", "erfahrung", "quelle_fehlt");
  const eintraege = [];
  let gelesen = false;
  for (const bereich of LEHRE_BEREICHE) {
    const r = lehrenFuer({ lehren: welt.lehren, bereich, kontext });
    if (r == null) continue;
    gelesen = true;
    const ziel = { view: LEHRE_ZIEL[bereich] || null, anker: "erfahrung.lehren" };
    for (const t of r.treffen) {
      eintraege.push(eintrag("Lektion gilt hier", {
        namen: [bereich, txt(t.lehre && t.lehre.text)].filter(Boolean), ziel }));
    }
    for (const u of r.unklar) {
      eintraege.push(eintrag("Lektion vielleicht einschlägig", {
        namen: [bereich, txt(u.lehre && u.lehre.text), ...(u.fehlt || [])].filter(Boolean), ziel }));
    }
  }
  if (!gelesen) return ungelesen("Lektionen", "erfahrung", "quelle_fehlt");
  return gruppe("Lektionen", "erfahrung", eintraege);
}

// ------------------------------------------------------------
//  L'AUDIT-PROBE — LA PROBE DÉJÀ TIRÉE, PAS UNE NOUVELLE.
//
//  Troisième refus de rejouer, et le plus net des trois. `auditProbe` LÈVE
//  quand son `ziel` manque, et ses six lignes dépendent entièrement de ce que
//  l'appelant lui a donné à lire : « `quellen` absent n'est PAS un objet vide,
//  c'est "rien n'a été lu", et les six lignes doivent le dire ». La tirer ici
//  avec un `quellen` que le volet aurait assemblé lui-même produirait une
//  probe MOINS informée que celle de l'écran de l'AKTE — et personne ne saurait
//  laquelle des deux le contrôleur a sous les yeux.
//
//  Le volet lit donc la probe que l'écran a tirée. Ses `zeilen` portent déjà
//  `gedeckt` : `true`, `false`, ou `null` pour « non évalué », qui est un
//  état à part entière et non un « non ».
// ------------------------------------------------------------
function auditProbeDerBaustelle(welt, name) {
  if (!hat(welt, "auditProbe")) return ungelesen("Audit-Probe", "radar", "quelle_fehlt");
  const p = welt.auditProbe;
  // La probe du monde vise-t-elle CE chantier ? Une probe tirée ailleurs ne
  // dit rien d'ici, et la montrer serait pire que de ne rien montrer.
  const ziel = p && p.ziel;
  if (!ziel || txt(ziel.id).toLowerCase() !== txt(name).toLowerCase()) {
    return ungelesen("Audit-Probe", "radar", "quelle_fehlt");
  }
  const eintraege = (p.zeilen || []).map((z) => eintrag(
    z && z.gedeckt === true ? "Prüfpunkt gedeckt"
      : z && z.gedeckt === false ? "Prüfpunkt offen"
        : "Prüfpunkt nicht bewertet",
    { namen: [txt(z && (z.punkt || z.titel)), txt(z && z.ergebnis)].filter(Boolean),
      ziel: { view: "projekte", anker: "akte.audit-probe" } }));
  return gruppe("Audit-Probe", "radar", eintraege);
}

// ============================================================
//  Wortlaut 455, lot C (08.10.2026) — LES CINQ OBJETS QUI MANQUAIENT AU §2.4 :
//  le Leistungsnachweis, le véhicule, le mois de paie, le dossier d'une
//  décision et le document. Même règle que plus haut : chaque groupe appelle
//  la fonction que l'écran du module appelle déjà, aux mêmes arguments ; une
//  source absente se dit `quelle_fehlt` ; un lecteur pas encore écrit se dit
//  `nicht_angeschlossen`, nommé dans NOCH_NICHT.
// ============================================================

/** LE LN : sa Schicht et ses personnes, jour par jour de sa semaine. */
function personenDesLn(welt, baustelle, weekTag) {
  if (!hat(welt, "weeks")) return ungelesen("Schicht und Personen", "zwilling", "quelle_fehlt");
  const dort = alleEinsaetze(welt.weeks).filter((e) => txt(e.weekTag) === txt(weekTag)
    && txt(e.baustelle).toLowerCase() === txt(baustelle).toLowerCase() && geplanteSchicht(e));
  const jeTag = new Map();
  for (const e of dort) {
    const d = e.monday ? dayDate(e.monday, e.tag) : null;
    const k = d ? isoDay(d) : String(e.tag);
    if (!jeTag.has(k)) jeTag.set(k, new Set());
    if (txt(e.name)) jeTag.get(k).add(txt(e.name));
  }
  const eintraege = [...jeTag.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([tag, namen]) => eintrag("Personen an diesem Tag", {
      namen: [tag, ...namen], zahl: namen.size,
      ziel: { view: "plan", anker: "wochenplan.gitter" } }));
  return gruppe("Schicht und Personen", "zwilling", eintraege);
}

/** LE LN : son état, lu dans la file des LN (`lnWarteschlange`). */
function standDesLn(welt, baustelle, weekTag) {
  const alle = lnDossiers(welt);
  if (alle == null) return ungelesen("Stand des Nachweises", "kette", "quelle_fehlt");
  const dort = alle.filter((d) => d && txt(d.weekTag) === txt(weekTag)
    && txt(d.titel).toLowerCase() === txt(baustelle).toLowerCase());
  const eintraege = dort.map((d) => eintrag("Stand des Leistungsnachweises", {
    namen: [txt(dossierMeta(d.status).label), txt(d.empfaenger && d.empfaenger.name)].filter(Boolean),
    ziel: { view: "ln", anker: "ln.warteschlange" } }));
  return gruppe("Stand des Nachweises", "kette", eintraege);
}

/** LE VÉHICULE : celui qui le conduit aujourd'hui, par la période du jour. */
function fahrerDesFahrzeugs(welt, id) {
  if (!hat(welt, "fzZuordnungen") || !hat(welt, "jetzt")) return ungelesen("Fahrer", "zwilling", "quelle_fehlt");
  const z = mitarbeiterFuerFahrzeugAm(welt.fzZuordnungen, id, c3oxPaieTag(welt.jetzt));   // M9 c3ox-paie (30.11) : le JOUR DE BERLIN de `jetzt` (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00)
  const ma = z && hat(welt, "stammdaten")
    ? ((welt.stammdaten.mitarbeiter || []).find((m) => m && m.id === z.mitarbeiterId) || null) : null;
  const name = txt(ma && ma.name) || txt(z && z.mitarbeiterName);
  const eintraege = z
    ? [eintrag("Fährt dieses Fahrzeug", { namen: [name, c3oxPaieTag(z.von)].filter(Boolean),   // M9 c3ox-paie (30.11) : le JOUR DE BERLIN du début de la Zuordnung, un instant (fuhrpark/logic.js l.339) (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00)
      ziel: { view: "fzzuord", anker: "fuhrpark.zuordnung" } })]
    : [];
  return gruppe("Fahrer", "zwilling", eintraege);
}

/** LE VÉHICULE : son TÜV, jugé par `tuevInfo`, le juge de la Fahrzeugliste. */
function tuevDesFahrzeugs(welt, id) {
  if (!hat(welt, "fahrzeuge") || !hat(welt, "jetzt")) return ungelesen("TÜV", "vorschau", "quelle_fehlt");
  const fz = (welt.fahrzeuge || []).find((f) => f && f.id === id);
  if (!fz) return gruppe("TÜV", "vorschau", []);
  const t = tuevInfo(fz.tuevBis, new Date(welt.jetzt));
  const wort = !t ? "Kein TÜV-Datum eingetragen"
    : (t.stufe === "ok" ? "TÜV gültig" : (t.stufe === "abgelaufen" ? "TÜV abgelaufen" : "TÜV läuft bald ab"));
  return gruppe("TÜV", "vorschau", [eintrag(wort, {
    namen: t ? [txt(fz.tuevBis).slice(0, 10)] : [], ziel: { view: "fzliste", anker: null } })]);
}

/** LE VÉHICULE : ses protocoles de remise, ses événements et ses coûts, comptés. */
function akteDesFahrzeugs(welt, id) {
  const quellen = [["fzProtokolle", "Übergabeprotokolle", "fzprotokoll"], ["fzEreignisse", "Ereignisse", "fzereignis"],
    ["fzKosten", "Kostenpositionen", "fzkosten"]];
  if (!quellen.some(([k]) => hat(welt, k))) return ungelesen("Protokolle und Kosten", "radar", "quelle_fehlt");
  const eintraege = [];
  for (const [k, wort, view] of quellen) {
    if (!hat(welt, k)) continue;
    const n = (welt[k] || []).filter((x) => x && x.fahrzeugId === id).length;
    eintraege.push(eintrag(wort, { zahl: n, ziel: { view, anker: null } }));
  }
  return gruppe("Protokolle und Kosten", "radar", eintraege);
}

/** Les lignes de paie du mois, par le lecteur du Lohn (`lohnZeilenAus`). */
const lohnZeilenDesMonats = (welt) => lohnZeilenAus({
  res: welt.lohnRes, vorschuesse: hat(welt, "vorschuesse") ? welt.vorschuesse : [],
  kraftstoff: welt.lohnabzuege, statusMap: hat(welt, "statusMap") ? welt.statusMap : null,
  sd: hat(welt, "stammdaten") ? welt.stammdaten : null,
});

/**  BUGS-947/S084-4 — LA PAIE D'UN AUTRE MOIS N'EST PAS CELLE DE CE MOIS.
 *
 *  La branche `art: "monat"` vérifiait la forme du mois demandé (`AAAA-MM`)
 *  puis ne le passait à personne : les deux groupes lisaient `welt.lohnRes`,
 *  QUEL QUE SOIT le mois qu'il porte. L'écran ouvert sur octobre montrait donc
 *  les personnes et les anomalies de septembre, sous le titre d'octobre, sans
 *  un mot. Un chiffre faux sous le bon titre est pire qu'un chiffre absent.
 *
 *  Le résultat de paie NOMME son mois (`berechneLohnMonat` rend
 *  `{ monat, rows, … }`, lohn/logic.js l.469). On le compare. Un résultat qui ne
 *  le nomme pas n'est pas rapprochable : il vaut « pas lu », jamais « c'est
 *  sûrement celui-là ». */
const lohnResPasst = (welt, monat) => {
  const m = txt(monat);
  const res = welt && welt.lohnRes;
  return !!m && !!res && typeof res === "object" && txt(res.monat) === m;
};

/** LE MOIS : les personnes décomptées. */
function personenDesMonats(welt, monat) {
  if (!hat(welt, "lohnRes") || !hat(welt, "lohnabzuege") || !lohnResPasst(welt, monat)) {
    return ungelesen("Personen des Monats", "zwilling", "quelle_fehlt");
  }
  const namen = new Set(lohnZeilenDesMonats(welt).map((z) => txt(z.name)).filter(Boolean));
  return gruppe("Personen des Monats", "zwilling", namen.size
    ? [eintrag("Personen mit Lohnzeilen", { zahl: namen.size, ziel: { view: "lohn", anker: null } })] : []);
}

/** LE MOIS : les anomalies du Prüfassistent, par type, sur tout le mois. */
function anomalienDesMonats(welt, monat) {
  if (!hat(welt, "lohnRes") || !hat(welt, "lohnabzuege") || !lohnResPasst(welt, monat)) {
    return ungelesen("Anomalien des Monats", "radar", "quelle_fehlt");
  }
  const jeTyp = new Map();
  for (const a of lohnAnomalien(lohnZeilenDesMonats(welt), welt.lohnRegeln || null, c3oxPaieTag(welt.jetzt) || null)) {   // M9 c3ox-paie (30.11) : le JOUR DE BERLIN de `jetzt`, comme PruefassistentPanel et LohnBereich (heuteIso) (hier : l'instant brut, comparé au jour d'une Schicht — une Schicht du jour passait « in der Zukunft » entre 00:00 et 01:00/02:00)
    const t = txt(a.typ) || "Abweichung";
    jeTyp.set(t, (jeTyp.get(t) || 0) + 1);
  }
  const eintraege = [...jeTyp.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([typ, n]) => eintrag("Anomalie dieser Art", { namen: [typ], zahl: n,
      ziel: { view: "lohn", anker: "lohn.pruefassistent" } }));
  return gruppe("Anomalien des Monats", "radar", eintraege);
}

/** LE DOSSIER : la tâche d'origine, telle que la file la porte encore. */
function ursprungDesDossiers(welt, profil, id) {
  if (!fileGelesen(welt)) return ungelesen("Ursprung", "kompass", "quelle_fehlt");
  if (!txt(profil)) return ungelesen("Ursprung", "kompass", "ohne_profil");
  const e = entscheidungenFuer(profil, welt).find((x) => x && txt(x.id) === txt(id));
  const eintraege = e
    ? [eintrag(txt(e.text), { namen: [txt(e.baustelle), txt(e.person)].filter(Boolean),
      zahl: Number.isFinite(e.anzahl) ? e.anzahl : null, ziel: { view: txt(e.ziel) || null, anker: null } })]
    : [eintrag("Die Aufgabe steht nicht mehr in der Liste", { ziel: { view: "entscheidungen", anker: null } })];
  return gruppe("Ursprung", "kompass", eintraege);
}

/** LE DOSSIER : ce que la même personne ou le même chantier porte encore. */
function nachbarnDesDossiers(welt, profil, id) {
  if (!fileGelesen(welt)) return ungelesen("Verwandte Aufgaben", "kompass", "quelle_fehlt");
  if (!txt(profil)) return ungelesen("Verwandte Aufgaben", "kompass", "ohne_profil");
  const alle = entscheidungenFuer(profil, welt);
  const e = alle.find((x) => x && txt(x.id) === txt(id));
  if (!e) return gruppe("Verwandte Aufgaben", "kompass", []);
  const gleich = (x) => (txt(e.person) && txt(x.person) && gleicherName(x.person, e.person))
    || (txt(e.baustelle) && txt(x.baustelle).toLowerCase() === txt(e.baustelle).toLowerCase());
  const eintraege = alle.filter((x) => x && !x.nichtGemessen && x.id !== e.id && gleich(x))
    .map((x) => eintrag(txt(x.text), { namen: [txt(x.baustelle), txt(x.person)].filter(Boolean),
      zahl: Number.isFinite(x.anzahl) ? x.anzahl : null, ziel: { view: txt(x.ziel) || null, anker: null } }));
  return gruppe("Verwandte Aufgaben", "kompass", eintraege);
}

/** LE DOCUMENT : sa personne, sa sorte, son échéance ; puis ce qui attend
 *  cette personne dans la file (seulement ce qui la NOMME). */
function dokumentGruppen(welt, profil, id) {
  if (!hat(welt, "maDokumente")) {
    return [ungelesen("Person und Frist", "radar", "quelle_fehlt"), ungelesen("Offene Aufgaben", "kompass", "quelle_fehlt")];
  }
  const d = (welt.maDokumente || []).find((x) => x && txt(x.id) === txt(id)) || null;
  if (!d) return [gruppe("Person und Frist", "radar", [])];
  const person = txt(d.maName || d.name);
  const typ = hat(welt, "dokumentTypen") ? (welt.dokumentTypen || []).find((t) => t && t.id === d.typId) : null;
  const ablauf = txt(d.ablaufAm || d.gueltigBis || d.ablauf).slice(0, 10);
  const kopf = gruppe("Person und Frist", "radar", [
    eintrag("Gehört zu", { namen: [person].filter(Boolean), ziel: { view: "dokumente", anker: "dokumente.liste" } }),
    ...(typ ? [eintrag("Dokumentart", { namen: [txt(typ.name)].filter(Boolean) })] : []),
    eintrag(ablauf ? "Gültig bis" : "Ohne Ablaufdatum", { namen: ablauf ? [ablauf] : [] }),
  ]);
  const aufgaben = person
    ? aufgabenZu(welt, profil, (e) => !!txt(e.person) && gleicherName(e.person, person))
    : gruppe("Offene Aufgaben", "kompass", []);
  return [kopf, aufgaben];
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
  person: [],
  baustelle: [],
  schicht: [],
  // Wortlaut 455, lot C : ce que le §2.4 promet et qu'aucun lecteur d'ici ne
  // sait encore lire sans un second calcul.
  ln: [["Versionen und Unterschriften", "kette"], ["Lohn zum Nachweis", "radar"]],
  fahrzeug: [["Fahrten und Fahrgemeinschaft", "zwilling"]],
  monat: [["Abschluss und Sperren", "radar"], ["Belege", "radar"]],
  dossier: [["Kette des Dossiers", "kette"]],
  dokument: [["Wer es verwendet", "radar"]],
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
 *                · `{ art:"ln", baustelle, weekTag }` · `{ art:"fahrzeug", id }`
 *                · `{ art:"monat", monat:"AAAA-MM" }` · `{ art:"dossier", id }`
 *                · `{ art:"dokument", id }` (Wortlaut 455, lot C)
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
      lnDerPerson(welt, name),
      lohnDerPerson(welt, name),
      istZeitenVon(welt, (teile) => gleicherName(teile.person, name)),
      unterkunftDerPerson(welt, name),
      fahrzeugDerPerson(welt, name),
      antraegeDerPerson(welt, name),
      unterweisungenDerPerson(welt, name),
      fahrgemeinschaftDerPerson(welt, name),
      lektionenFuer(welt, { funktion: null }),
      aufgabenZu(welt, profil, (e) => betrifftPerson(e, name)),
      ...nochNicht("person"),
    ] };
  }

  if (art === "baustelle" && name) {
    return { objekt: { art, name }, gruppen: [
      schichtenDerBaustelle(welt, name),
      personenDerBaustelle(welt, name),
      lnDerBaustelle(welt, name),
      materialDerBaustelle(welt, name),
      auftragDerBaustelle(welt, name),
      unterkuenfteDerBaustelle(welt, name),
      margeDerBaustelle(welt, name),
      lektionenFuer(welt, lehreKontextFuerBaustelle(welt, name)),
      auditProbeDerBaustelle(welt, name),
      maengelDerBaustelle(welt, name),
      aufgabenZu(welt, profil, (e) => betrifftSchicht(e, { baustelle: name })),
      ...nochNicht("baustelle"),
    ] };
  }

  if (art === "schicht" && sid) {
    return { objekt: { art, sid }, gruppen: [
      personenDerSchicht(welt, sid),
      bestaetigungDerSchicht(welt, sid),
      ruhezeitDerSchicht(welt, sid),
      lnDerSchicht(welt, sid),
      istZeitenVon(welt, (teile) => txt(teile.sid) === txt(sid)),
      unterkunftUndFahrtDerSchicht(welt, sid),
      materialDerSchicht(welt, sid),
      aufgabenZu(welt, profil, (e) => betrifftSchicht(e, { sid })),
      ...nochNicht("schicht"),
    ] };
  }

  // Wortlaut 455, lot C — les cinq objets qui manquaient.
  const baustelle = txt(objekt && objekt.baustelle);
  const weekTag = txt(objekt && objekt.weekTag);
  const id = txt(objekt && objekt.id);
  const monat = txt(objekt && objekt.monat);

  if (art === "ln" && baustelle && weekTag) {
    return { objekt: { art, baustelle, weekTag }, gruppen: [
      personenDesLn(welt, baustelle, weekTag),
      standDesLn(welt, baustelle, weekTag),
      lektionenFuer(welt, lehreKontextFuerBaustelle(welt, baustelle)),
      aufgabenZu(welt, profil, (e) => betrifftSchicht(e, { baustelle })),
      ...nochNicht("ln"),
    ] };
  }

  if (art === "fahrzeug" && id) {
    return { objekt: { art, id }, gruppen: [
      fahrerDesFahrzeugs(welt, id),
      tuevDesFahrzeugs(welt, id),
      akteDesFahrzeugs(welt, id),
      ...nochNicht("fahrzeug"),
    ] };
  }

  if (art === "monat" && /^\d{4}-\d{2}$/.test(monat)) {
    return { objekt: { art, monat }, gruppen: [
      personenDesMonats(welt, monat),
      anomalienDesMonats(welt, monat),
      aufgabenZu(welt, profil, (e) => /^lohn/.test(txt(e.regel))),
      ...nochNicht("monat"),
    ] };
  }

  if (art === "dossier" && id) {
    return { objekt: { art, id }, gruppen: [
      ursprungDesDossiers(welt, profil, id),
      nachbarnDesDossiers(welt, profil, id),
      ...nochNicht("dossier"),
    ] };
  }

  if (art === "dokument" && id) {
    return { objekt: { art, id }, gruppen: [
      ...dokumentGruppen(welt, profil, id),
      ...nochNicht("dokument"),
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
// M9 c3ox-paie (30.11) : le JOUR DE BERLIN d'un instant (`welt.jetzt` l.433, 482, 506, 846, 1019, 1097 ; `z.von` l.1024), modèle `instantTag` (kraftstoff/belegStellvertretend.js). Une Date → son jour de Berlin ; un jour seul (« 2026-11-20 ») reste ce jour ; un instant SANS fuseau se lit en UTC (on ajoute « Z ») ; un instant que le moteur ne sait pas lire garde ses dix premiers caractères (la lecture d'hier) ; un illisible : "".
function c3oxPaieTag(x) { if (x instanceof Date) return Number.isNaN(x.getTime()) ? "" : (berlinTag(x) || ""); const s = String(x == null ? "" : x).trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s; const m = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}.*)$/.exec(s); if (!m) return ""; const iso = m[1] + "T" + m[2]; return berlinTag(/(Z|[+-]\d{2}(:?\d{2})?)$/i.test(iso) ? iso : iso + "Z") || m[1]; }
