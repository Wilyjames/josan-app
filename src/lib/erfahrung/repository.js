// ============================================================
//  S6 · 01.10.2026 — LA PORTE DES LEÇONS (`state:lehren`).
//  (Concept concret v1, §4 ; concept « entreprise vivante » v1, §11 ;
//   Wortlaut 268 et Wortlaut 274.)
//
//  TROIS GESTES QUI ÉCRIVENT, ET AUCUN QUI EFFACE.
//   · `lehreSchreiben`     — tenir une leçon, avec son auteur, sa portée,
//                            son action et sa source ;
//   · `lehreSchliessen`    — la clore, AVEC son motif ;
//   · `lehreWiederoeffnen` — la rouvrir, AVEC son motif.
//  Une leçon ne se supprime pas et son texte ne se réécrit pas : une leçon
//  devenue fausse se clôt (« ersetzt durch … ») et une autre s'écrit. Le
//  texte qu'un préparateur a lu un jour reste celui qu'il a lu.
//
//  QUI ÉCRIT. Le domaine `erfahrung` de la matrice (roles.js) — jamais une
//  seconde liste écrite ici. La garde est `torWache("erfahrung")`, posée
//  par `seriellesRepository` DEVANT le magasin : par l'écran, par un chemin
//  périmé ou par le réseau, la porte est la même.
//
//  CE QUI LA PRODUIT, CE QUI LA REÇOIT (la règle du déclencheur manquant).
//   · produit : la carte « Erfahrung » des trois écrans de préparation
//     (`modules/erfahrung/components/ErfahrungAbschnitt.jsx`), geste
//     « Lehre festhalten », qui propose comme source les retours, décisions
//     et constats du Verlauf de CETTE situation ;
//   · reçoit : la même carte, à la préparation suivante d'une situation de
//     même portée (`lehrenFuer`, lehren.js) — et, pour la clôture ou la
//     réouverture, le profil de l'auteur, par la cloche.
//
//  LE SECOND CLIC N'ÉCRIT RIEN. L'identifiant d'une leçon est DÉTERMINISTE
//  (`lehreId` : écran, portée, texte) : rejouer « Lehre festhalten » rend la
//  même leçon, `unveraendert`, sans seconde ligne au magasin ni au Verlauf.
// ============================================================
import { sGet, sSet, seriellesRepository, frischGelesen } from "../storage.js";
import { torWache } from "../torwache.js";
import { logEreignis, ohneWarten, akteurPerson, verlaufAkteur } from "../verlauf.js";
import { clean } from "../format.js";
import { queryClient } from "../../data/queryClient.js";
import { DROLE_LABEL, istProfil } from "../roles.js";
import {
  LEHREN_KEY, LEHREN_BEREICH, lehrePruefen, lehreId, normGeltung, normQuelle,
  lehreGelesen, lehreStand, bestaetigtAm, naechsterRang, lehreRefus,
} from "./lehren.js";

import { darfAlleLehren, lehrenEigeneAn, lehreMeine, meinKonto, nurEigeneLehren } from "./lehrenEigen1224.js";

export { LEHREN_KEY, LEHREN_QK, LEHREN_BEREICH } from "./lehren.js";

const txt = (v) => clean(v);
const nurListe = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const findeL = (liste, id) => liste.find((l) => l && l.id === txt(id)) || null;

/** Qui agit. La personne et le rôle sont DEUX colonnes depuis le n°159 : un
 *  rôle n'est jamais un auteur. */
function handelnde(von, drole) {
  const a = verlaufAkteur();
  const person = akteurPerson(von) || (a && a.name) || null;
  const rolle = txt(drole) || (a && a.drole ? txt(a.drole) : "") || null;
  return { person, rolle };
}

/** Trace best-effort : un journal muet ne fait jamais échouer un geste. */
async function spure(e) {
  try { const lauf = logEreignis({ domaene: "erfahrung", ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[erfahrung] Verlauf", err); }
}

/** Les écrans qui lisent les leçons relisent. Hors React (banc, semis), rien
 *  à invalider. */
function invalidiere() {
  try {
    queryClient.invalidateQueries({ queryKey: ["lehren"] });
    queryClient.invalidateQueries({ queryKey: ["erfahrung"] });
  } catch { /* hors React */ }
}

/**
 * LA CLOCHE DE LA CLÔTURE ET DE LA RÉOUVERTURE. Elle sonne chez le PROFIL de
 * l'auteur — l'équipe qui a appris la leçon apprend qu'elle ne réapparaîtra
 * plus (ou qu'elle réapparaît). Jamais chez un profil que la matrice ne
 * connaît pas : une cloche adressée à un profil inconnu de `DISPO_ALLOW`
 * n'atterrit chez personne, sans un mot d'erreur. L'identifiant porte le RANG :
 * une réémission du même événement n'écrit rien de plus.
 *
 * LE TITRE EST UNE PHRASE ALLEMANDE, traduite à la lecture comme les cent
 * autres cloches de la maison — jamais un code que l'écran composerait : rien
 * ne compose les codes.
 */
async function glocke(l, art, { rang, grund }) {
  const rolle = txt(l.autorRolle);
  if (!rolle || !istProfil(rolle)) return null;
  const geschlossen = art === "geschlossen";
  try {
    const { notificationsRepository } = await import("../../modules/notifications/repository.js");
    return await notificationsRepository.sende({
      id: `lehre:${l.id}:${art}:${rang}`, an: "dispo:" + rolle,
      typ: geschlossen ? "lehre_geschlossen" : "lehre_wiedergeoeffnet", prioritaet: "info",
      titel: geschlossen ? "Eine Lehre wurde geschlossen" : "Eine Lehre wurde wieder geöffnet",
      text: geschlossen
        ? "Sie erscheint nicht mehr in der Vorbereitung."
        : "Sie erscheint wieder in der Vorbereitung.",
      ref: { lehre: l.id, bereich: l.bereich },
      // Les valeurs variables voyagent en MORCEAUX, hors de la phrase : un
      // texte de leçon ne se traduit pas.
      stuecke: { lehre: l.text, grund: txt(grund) || null },
    });
  } catch (e) { console.warn("[erfahrung] Glocke", e); return null; }
}

const gelesen = (l) => lehreGelesen(l);
/** Le droit étroit seul (24.12.) : la leçon d'un autre se lit, ne se clôt pas. */
const fremde = (l) => !darfAlleLehren() && nurEigeneLehren() && !lehreMeine(l);

const _lehrenRoh = {
  /** Lecture pure — hors file d'attente. `null` quand la lecture n'a PAS
   *  abouti au serveur (`frischGelesen` faux : sGet a rendu son repli) ; une
   *  clé jamais écrite mais LUE rend `[]` — « lu, et aucune leçon », comme la
   *  forme vide de la sortie d'usine. */
  async liste() {
    const roh = await sGet(LEHREN_KEY, null);
    if (roh == null && !frischGelesen(LEHREN_KEY)) return null;
    return nurListe(roh).map(gelesen).filter(Boolean);
  },

  /** UNE leçon, ou `null`. */
  async holen(id) {
    const l = findeL(nurListe(await sGet(LEHREN_KEY, null)), id);
    return l ? gelesen(l) : null;
  },

  /**
   * ① TENIR UNE LEÇON. La vérification est pure (`lehrePruefen`) et passe
   * AVANT toute lecture du magasin : une leçon sans portée, sans source ou
   * qui viserait une personne ne touche à rien.
   *
   * @rueckweg lehreSchliessen
   */
  async lehreSchreiben({ text, bereich, geltung = null, aktion = null, quelle = null,
    von = null, drole = null, jetzt = null } = {}) {
    const nein = lehrePruefen({ text, bereich, geltung, aktion, quelle });
    if (nein) return nein;
    // ------------------------------------------------------------
    //  S061-5 (BUGS-947) — UNE LECTURE TOMBEE PASSAIT POUR UN MAGASIN VIDE.
    //
    //  `nurListe(sGet(..., null))` rend `[]` aussi bien pour « lu, aucune
    //  lecon » que pour « la lecture n a pas abouti au serveur ». Dans le
    //  second cas, `sSet(LEHREN_KEY, [...alt, neu])` partait avec `alt = []` :
    //  TOUTES les lecons du depot etaient remplacees par la seule qu on venait
    //  d ecrire. `liste()`, deux portes plus haut, fait deja cette distinction
    //  (`frischGelesen`) ; les portes d ECRITURE, non — et c est la ou elle
    //  coute le plus cher.
    // ------------------------------------------------------------
    const rohAlt = await sGet(LEHREN_KEY, null);
    if (rohAlt == null && !frischGelesen(LEHREN_KEY)) return lehreRefus("speicher_stumm");
    const alt = nurListe(rohAlt);
    const id = lehreId({ bereich, geltung, text });
    const da = findeL(alt, id);
    // LE SECOND CLIC — la même leçon existe déjà : rien ne s'écrit, et le
    // geste se NOMME (doctrine K1690 : une écriture qui ne change rien se dit
    // `unveraendert`, elle ne disparaît pas du récit).
    if (da) return { neu: false, unveraendert: txt(da.text) === txt(text), lehre: gelesen(da) };
    const { person, rolle } = handelnde(von, drole);
    const am = txt(jetzt) || new Date().toISOString();
    const lehre = {
      id, text: txt(text), bereich: txt(bereich),
      geltung: normGeltung(geltung),
      aktion: txt(aktion) || null,
      quelle: normQuelle(quelle),
      autor: person || null, autorRolle: rolle || null, ...(lehrenEigeneAn() && meinKonto() ? { autorKonto: meinKonto() } : {}), am,
      ereignisse: [],
    };
    await sSet(LEHREN_KEY, [...alt, lehre]);
    await spure({ aktion: "lehre_festgehalten", akteur: person, rolle: DROLE_LABEL[rolle] || rolle,
      ref: id, nachher: lehre.text,
      details: { bereich: lehre.bereich, geltung: lehre.geltung, aktion: lehre.aktion,
        quellen: lehre.quelle.verlaufIds.length + lehre.quelle.dokumente.length } });
    invalidiere();
    return { neu: true, unveraendert: false, lehre: gelesen(lehre) };
  },

  /**
   * ② CLORE UNE LEÇON, avec son motif. Elle ne réapparaît plus à la
   * préparation ; elle reste au magasin, avec son texte et sa source.
   *
   * @rueckweg lehreWiederoeffnen
   */
  async lehreSchliessen({ id, grund = "", von = null, drole = null, jetzt = null } = {}) {
    if (!clean(grund)) return lehreRefus("ohne_grund");   // Grund ist Pflicht
    // S061-5 : sur une lecture tombee, la liste vide faisait rendre
    //  « unbekannte_lehre » — « cette lecon n existe pas » — pour une lecon qui
    //  existe et qu on n a pas pu lire. Rien n etait ecrit, mais le motif
    //  mentait, et c est lui qui voyage jusqu a l ecran.
    const rohAlt = await sGet(LEHREN_KEY, null);
    if (rohAlt == null && !frischGelesen(LEHREN_KEY)) return lehreRefus("speicher_stumm");
    const alt = nurListe(rohAlt);
    const l = findeL(alt, id);
    if (!l) return lehreRefus("unbekannte_lehre", { id: txt(id) || null });
    if (fremde(l)) return lehreRefus("nicht_eigene");
    if (lehreStand(l) === "geschlossen") return lehreRefus("schon_geschlossen");
    const { person, rolle } = handelnde(von, drole);
    const am = txt(jetzt) || new Date().toISOString();
    const rang = naechsterRang(l);
    const neu = { ...l, ereignisse: [...nurListe(l.ereignisse),
      { art: "geschlossen", am, von: person || null, rolle: rolle || null, grund: txt(grund), rang }] };
    await sSet(LEHREN_KEY, alt.map((x) => (x.id === l.id ? neu : x)));
    await spure({ aktion: "lehre_geschlossen", akteur: person, rolle: DROLE_LABEL[rolle] || rolle,
      ref: l.id, vorher: "aktiv", nachher: "geschlossen", grund: txt(grund),
      details: { bereich: l.bereich, rang } });
    await glocke(l, "geschlossen", { rang, grund });
    invalidiere();
    return { art: "geschlossen", lehre: gelesen(neu) };
  },

  /**
   * ③ ROUVRIR UNE LEÇON CLOSE, avec son motif — la seule voie par laquelle
   * une leçon close réapparaît (mission S6, point 4).
   */
  async lehreWiederoeffnen({ id, grund = "", von = null, drole = null, jetzt = null } = {}) {
    if (!clean(grund)) return lehreRefus("ohne_grund");   // Grund ist Pflicht
    // S061-5 : sur une lecture tombee, la liste vide faisait rendre
    //  « unbekannte_lehre » — « cette lecon n existe pas » — pour une lecon qui
    //  existe et qu on n a pas pu lire. Rien n etait ecrit, mais le motif
    //  mentait, et c est lui qui voyage jusqu a l ecran.
    const rohAlt = await sGet(LEHREN_KEY, null);
    if (rohAlt == null && !frischGelesen(LEHREN_KEY)) return lehreRefus("speicher_stumm");
    const alt = nurListe(rohAlt);
    const l = findeL(alt, id);
    if (!l) return lehreRefus("unbekannte_lehre", { id: txt(id) || null });
    if (fremde(l)) return lehreRefus("nicht_eigene");
    if (lehreStand(l) !== "geschlossen") return lehreRefus("nicht_geschlossen");
    const { person, rolle } = handelnde(von, drole);
    const am = txt(jetzt) || new Date().toISOString();
    const rang = naechsterRang(l);
    const neu = { ...l, ereignisse: [...nurListe(l.ereignisse),
      { art: "wiedergeoeffnet", am, von: person || null, rolle: rolle || null, grund: txt(grund), rang }] };
    await sSet(LEHREN_KEY, alt.map((x) => (x.id === l.id ? neu : x)));
    await spure({ aktion: "lehre_wiedergeoeffnet", akteur: person, rolle: DROLE_LABEL[rolle] || rolle,
      ref: l.id, vorher: "geschlossen", nachher: "aktiv", grund: txt(grund),
      details: { bereich: l.bereich, rang } });
    await glocke(l, "wiedergeoeffnet", { rang, grund });
    invalidiere();
    return { art: "wiedergeoeffnet", lehre: gelesen(neu) };
  },

  /**
   * ④ « STIMMT NOCH » (JUMEAU-3, 25.12.2026) : la leçon reste active, sa prochaine prüfung repart d'aujourd'hui.
   *  Le retour ajoute un événement, il n'efface pas la confirmation. @rueckweg lehreBestaetigungZurueck
   *  Aucune cloche neuve : la question elle-même disparaît (ou revient) là où elle se lit.
   *  @leser bestaetigtAm src/lib/erfahrung/lehreRevision1225.js
   */
  async lehreBestaetigen({ id, von = null, drole = null, jetzt = null } = {}) { return pruefung(id, "bestaetigt", { von, drole, jetzt }); },
  /** Le retour de ④ : la question revient dans « Das habe ich gelernt ».
   *  @leser bestaetigtAm src/lib/erfahrung/lehreRevision1225.js */
  async lehreBestaetigungZurueck({ id, zu, von = null, drole = null, jetzt = null } = {}) { return pruefung(id, "bestaetigung_zurueck", { von, drole, jetzt, zu }); },
};
async function pruefung(id, art, { von, drole, jetzt, zu = null }) {
  const rohAlt = await sGet(LEHREN_KEY, null); if (rohAlt == null && !frischGelesen(LEHREN_KEY)) return lehreRefus("speicher_stumm");
  const alt = nurListe(rohAlt), l = findeL(alt, id); if (!l) return lehreRefus("unbekannte_lehre", { id: txt(id) || null });
  if (fremde(l)) return lehreRefus("nicht_eigene"); if (lehreStand(l) === "geschlossen") return lehreRefus("schon_geschlossen");
  const { person, rolle } = handelnde(von, drole), am = txt(jetzt) || new Date().toISOString();
  //  Second clic, second onglet : la réponse du même jour (ou le même retour) est déjà là. Rien de plus au magasin ni au Verlauf.
  const schon = zu ? (nurListe(l.ereignisse).find((e) => e && e.art === art && txt(e.zu) === txt(zu)) || {}).am : art === "bestaetigt" && String(bestaetigtAm(l) || "").slice(0, 10) === am.slice(0, 10) ? bestaetigtAm(l) : null;
  if (schon) return { art, am: schon, unveraendert: true, lehre: gelesen(l) };
  const neu = { ...l, ereignisse: [...nurListe(l.ereignisse), { art, am, von: person || null, rolle: rolle || null, ...(zu ? { zu: txt(zu) } : {}) }] };
  await sSet(LEHREN_KEY, alt.map((x) => (x.id === l.id ? neu : x)));
  await spure({ aktion: art === "bestaetigt" ? "lehre_bestaetigt" : "lehre_bestaetigung_zurueck", akteur: person, rolle: DROLE_LABEL[rolle] || rolle, ref: l.id, details: { bereich: l.bereich } });
  invalidiere(); return { art, am, lehre: gelesen(neu) };
}

export const _lehrenRepositoryRoh = _lehrenRoh;

/** La porte, dans la file d'écriture de SA clé, avec la garde de son domaine.
 *  `liste` et `holen` sont des LECTURES : le droit de regarder vit dans les
 *  vues des écrans hôtes, jamais dans la matrice d'écriture. */
const nurEigeneLehren0 = () => nurEigeneLehren();
export const lehrenRepository = seriellesRepository(LEHREN_KEY, _lehrenRoh, {
  nurLesen: ["liste", "holen"],
  wache: torWache("erfahrung", { auch: { lehreSchreiben: nurEigeneLehren0, lehreSchliessen: nurEigeneLehren0, lehreWiederoeffnen: nurEigeneLehren0, lehreBestaetigen: nurEigeneLehren0, lehreBestaetigungZurueck: nurEigeneLehren0 } }),
});

/** Le domaine, nommé pour les bancs et les écrans. */
export const ERFAHRUNG_SCHREIBBEREICH = LEHREN_BEREICH;
