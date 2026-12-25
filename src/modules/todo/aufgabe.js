// ============================================================
//  D2 (F6) — LA TÂCHE COMME COLONNE VERTÉBRALE.
//
//  Clause 219 du Wortlaut (« fait tout selon ton vorschlag »), concept de
//  professionnalisation du 28.09, update 8 : « Les neuf états et leurs
//  transitions restent. Chaque tâche : titre actionnable, description,
//  source, chantier, Schicht, créateur, responsable unique ou équipe
//  explicite, échéance, priorité, pièces, commentaires datés, motif de
//  blocage, dépendance, preuve de réalisation, contrôle, historique. […] Un
//  exécutant ne s'auto-valide pas ; la garde de rôle est fermée. »
//
//  CE FICHIER NE REFAIT RIEN. L'objet tâche, ses neuf états, son tri, ses
//  compteurs et ses deux gardes vivent chez `koordination` depuis le 18.07 ;
//  ce module les lit, comme `todo/logic.js` le fait déjà pour tout le reste
//  (« on ne redéfinit rien, on ré-exporte »). Ce qui est NEUF ici, et
//  seulement cela :
//
//   ① LE CATALOGUE DES SOURCES (`REF_TABELLEN`). `refTabelle` existait,
//     s'écrivait, et n'était lisible NULLE PART : aucune table ne disait ce
//     que « ma_dokumente » veut dire, où on va le voir, ni si la pièce
//     jointe appartient à la tâche ou à sa source. Un écran qui devine une
//     catégorie invente une fiche (leçon « catégorie inconnue = fiche
//     condamnée », 2026) : `refTabelleInfo` rend `null` pour un nom hors
//     catalogue, JAMAIS un objet vide, et l'écran écrit le nom brut.
//     Étendu aux cinq sources que le concept nomme : `berichte`,
//     `dokumente`, `einweisungen`, `unterkunft`, `material`.
//
//   ② LES TROIS CHAMPS NEUFS, et ce qu'ils EXIGENT — jamais plus.
//       · `blockGrund`   : on ne bloque pas sans dire pourquoi. C'est la
//         règle de la maison depuis le 09.08 (« un refus exige son motif ») ;
//         un blocage muet laisse le poseur devant une tâche arrêtée sans
//         savoir sur quoi. EXIGÉ pour `blockiert`, et pour lui seul.
//       · `abhaengigVon`: la tâche qui doit être finie d'abord. JAMAIS
//         exigé — une petite tâche n'en a pas. Mais quand elle existe, elle
//         MORD : on ne déclare pas faite une tâche dont la précédente est
//         encore ouverte, sinon la dépendance n'est qu'une décoration.
//       · `nachweis`    : la preuve de réalisation. JAMAIS exigée par
//         défaut. Elle l'est quand le poseur l'a DEMANDÉE en posant la
//         tâche (`nachweisPflicht`) — une exigence qui surgirait au moment
//         de clore serait un refus que personne n'a annoncé.
//
//   ③ LA GARDE DE RÔLE, FERMÉE. Elle ne l'était pas : `todoStatus`
//     n'appliquait `darfAufgabeMelden` / `darfAufgabePruefen` que si
//     l'appelant NOMMAIT sa rolle — l'écran « Alle Aufgaben » l'avait déjà
//     payé une fois (17.09, « les deux gardes étaient dormantes ici »).
//     Deux fermetures, et elles sont de nature différente :
//       · la rolle se RÉSOUT : à défaut d'argument, celle de la session
//         (`verlaufAkteur().drole`, posée au login). Hors session la garde
//         se tait — c'est mot pour mot la doctrine de `lib/torwache.js`, et
//         c'est ce qui fait qu'elle ne retire rien à un banc ni à un semis ;
//       · L'EXÉCUTANT NE SIGNE JAMAIS SA PROPRE ENDABNAHME, et cette
//         fermeture-là ne demande aucun argument : elle lit la tâche. Qui a
//         rendu compte (`statusVerlauf`, dernier `erledigt`) ne peut pas
//         être celui qui juge. Un appelant qui tait sa rolle ne contourne
//         donc plus rien.
//     LA SEULE EXCEPTION, NOMMÉE : quand celui qui a donné la tâche est
//     aussi celui qui la porte, il n'y a personne d'autre pour signer. La
//     porte le laisse passer — et la trace le dit.
//
//   ④ LES RAPPELS, AUX SEULES PERSONNES CONCERNÉES. Le porteur d'une tâche
//     ouverte dont la Frist OPPOSABLE est atteinte, et lui seul. Sans
//     doublon : la cloche porte un identifiant stable et un contenu qui ne
//     change pas dans la journée — deux ouvertures de l'app rendent donc UN
//     rappel (`meldungUnveraendert`, la mécanique de la maison depuis le
//     08.08), et le rappel ne rajeunit pas.
//
//  LA FRIST OPPOSABLE, PARTOUT. Décision 22 du 05.09 : c'est
//  `massgeblicheFrist` qui compte, jamais `deadline` seul. Le calendrier ne
//  la lisait pas (il rangeait la tâche sur `t.deadline`) : une tâche engagée
//  au 21 et demandée au 22 tombait sur le 22 dans la grille et comptait en
//  retard dès le 21 dans les compteurs. Une seule autorité.
// ============================================================
import { clean } from "../../lib/format.js";
// Le JOUR LOCAL, une seule autorité : `isoDay`. C'est mot pour mot ce que
// `koordination/logic.js` appelle `isoTag` chez lui (même corps), et c'est la
// lecture que la maison a tranchée au n°252 — trancher un ISO rend le jour
// UTC, « entre 00:00 et 02:00 UTC est encore la veille ».
import { isoDay } from "../../lib/dates.js";
import { verlaufAkteur } from "../../lib/verlauf.js"; import { schalterAn } from "../../data/backendFlag.js"; import { nurDiePerson } from "./logic.js";   // AUDIT2-1113 A2-gestes-04 / -14
import { istProfil, DROLE_LABEL } from "../../lib/roles.js";
import {
  TODO_STATUS, massgeblicheFrist, aufgabePoseur, istUeberfaellig,
  darfAufgabeMelden, darfAufgabePruefen,
  AUFGABE_ENDZUSTAENDE, AUFGABE_WIEDEROEFFNEN_ZIELE, darfAufgabeWiederoeffnen,
} from "../koordination/logic.js";

const text = (v) => clean(v == null ? "" : String(v));

// ------------------------------------------------------------
//  ① LE CATALOGUE DES SOURCES D'UNE TÂCHE.
//
//  `ziel` est une VUE de la maison (`lib/roles.js`, `ansichtenVon`) ; `anker`
//  est une ancre du registre des pages (`src/diagnose/abbildung-seiten.json`)
//  quand l'écran propriétaire en a une. Une source dont l'écran n'a PAS
//  encore d'ancre n'en reçoit pas une fabriquée — elle vaut `null`, et
//  l'écran retombe sur la vue, qui est réelle. C'est la règle que D1 a posée
//  pour `ENTSCHEIDUNG_ANKER`, et elle ne se réécrit pas ici.
//
//  `traegtDateien` dit qui GARDE les pièces. Un rapport et un
//  Leistungsnachweis portent les leurs : la tâche les RÉFÉRENCE, elle ne les
//  recopie pas. Deux copies d'une même pièce divergent au premier retrait —
//  et c'est la pièce du dossier, pas celle de la tâche, qui fait foi.
// ------------------------------------------------------------
export const REF_TABELLEN = Object.freeze({
  // — les cinq sources que le concept ajoute (update 8) —
  berichte: Object.freeze({ label: "Bericht", ziel: "berichte", anker: "chefin-bericht-lesen", traegtDateien: true }),
  dokumente: Object.freeze({ label: "Dokument", ziel: "dokumente", anker: "verwaltung-dokument-pruefen", traegtDateien: true }),
  // Aucune ancre au registre pour les Einweisungen : la vue existe
  // (`schulungen`), l'ancre n'est pas écrite — on ne l'invente pas.
  einweisungen: Object.freeze({ label: "Einweisung", ziel: "schulungen", anker: null, traegtDateien: true }),
  unterkunft: Object.freeze({ label: "Unterkunft", ziel: "unterkunft", anker: "verwaltung-unterkunft-vertrag", traegtDateien: false }),
  material: Object.freeze({ label: "Material", ziel: "material", anker: "material-engpass-avant-einsatz", traegtDateien: false }),
  // — celles que le dépôt écrivait déjà, enfin nommées —
  leistungsnachweise: Object.freeze({ label: "Leistungsnachweis", ziel: "ln", anker: "teamleiter-ln-anfordern", traegtDateien: true }),
  ln: Object.freeze({ label: "Leistungsnachweis", ziel: "ln", anker: "teamleiter-ln-anfordern", traegtDateien: true }),
  rechnungen: Object.freeze({ label: "Rechnung", ziel: "ln", anker: "lnb-rechnung-abgleich", traegtDateien: true }),
  ma_dokumente: Object.freeze({ label: "Mitarbeiter-Dokument", ziel: "dokumente", anker: "verwaltung-dokument-pruefen", traegtDateien: true }),
  kraftstoff_anfragen: Object.freeze({ label: "Kraftstoff-Anfrage", ziel: "fuel", anker: "mitarbeiter-kraftstoff-beleg", traegtDateien: true }),
  zuweisungen: Object.freeze({ label: "Schicht", ziel: "unbest", anker: "einsatzleiter-unbest-board-lecture", traegtDateien: false }),
  kosten: Object.freeze({ label: "Kosten", ziel: "kosten", anker: "verwaltung-kosten-erfassen", traegtDateien: true }),
  durchfuehrung: Object.freeze({ label: "Durchführung", ziel: "durchfuehrung", anker: null, traegtDateien: false }),
  stellungnahmen: Object.freeze({ label: "Stellungnahme", ziel: "notation", anker: null, traegtDateien: false }),
  // La file unique de D1. Son écran n'a pas encore d'ancre au registre.
  entscheidungen: Object.freeze({ label: "Entscheidung", ziel: "todosall", anker: null, traegtDateien: false }),
  // 07.11.2026 · T2-n (v22) : l'Aufgabe attribuée dans Team. `refId` = l'id du
  // message ; « im Chat zeigen » ouvre l'onglet Team. Pas d'ancre au registre.
  team_nachrichten: Object.freeze({ label: "Team-Nachricht", ziel: "showroom", anker: null, traegtDateien: false }),
});

/** Ce que la maison sait de cette table — ou `null`. JAMAIS un objet vide :
 *  un nom hors catalogue est un INCONNU, et l'écran doit pouvoir le dire au
 *  lieu de rendre une fiche muette (« catégorie inconnue = fiche condamnée »). */
export function refTabelleInfo(tabelle) {
  const k = text(tabelle);
  return (k && Object.prototype.hasOwnProperty.call(REF_TABELLEN, k)) ? REF_TABELLEN[k] : null;
}

/** La source d'une tâche, lisible : `null` si elle n'en a pas, et
 *  `bekannt: false` si elle en a une que le catalogue ne connaît pas. */
export function aufgabeQuelle(t) {
  const x = t || {};
  const tabelle = text(x.refTabelle);
  if (!tabelle || tabelle === "zwilling") return null;   // V7 25.12 : der Faden des Digitalen Zwillings ist keine Seite ; seine Knöpfe stehen auf der Aufgabe (AufgabeSachen.jsx)
  const info = refTabelleInfo(tabelle);
  return {
    tabelle,
    refId: text(x.refId) || null,
    bekannt: !!info,
    label: info ? info.label : tabelle,
    ziel: info ? info.ziel : null,
    anker: info ? info.anker : null,
    traegtDateien: info ? info.traegtDateien : false,
  };
}

/** Les pièces d'une tâche : les SIENNES, et celles qui restent sur sa
 *  source. `quelle` non nul veut dire « va les chercher là-bas ». */
export function aufgabeAnlagen(t) {
  const x = t || {};
  const q = aufgabeQuelle(x);
  return {
    eigene: Array.isArray(x.dateien) ? x.dateien.filter((d) => d && d.dateiId) : [],
    quelle: q && q.traegtDateien ? q : null,
  };
}

/** Le refus d'une pièce posée sur une tâche dont la SOURCE porte les
 *  siennes — ou `null`. Deux copies d'une même pièce divergent. */
export function anlagenVerbot(t) {
  const x = t || {};
  const dateien = Array.isArray(x.dateien) ? x.dateien.filter((d) => d && d.dateiId) : [];
  if (!dateien.length) return null;
  const q = aufgabeQuelle(x);
  if (!q || !q.traegtDateien) return null;
  return "Die Anlagen bleiben bei der Quelle — die Aufgabe verweist darauf";
}

// ------------------------------------------------------------
//  ② LES TROIS CHAMPS NEUFS, ET CE QU'ILS EXIGENT
// ------------------------------------------------------------
/** Les trois champs, nommés une fois : un écran qui en oublie un se voit. */
export const AUFGABE_FELDER_NEU = Object.freeze(["blockGrund", "abhaengigVon", "nachweis"]);

/** La preuve est-elle exigée pour CETTE tâche ? Seulement si le poseur l'a
 *  demandée. Une exigence qui surgirait au moment de clore serait un refus
 *  que personne n'a annoncé. */
export function nachweisPflichtig(t) {
  return !!(t && t.nachweisPflicht);
}

/** La tâche dont celle-ci dépend, si elle est encore OUVERTE. Rend `null`
 *  quand il n'y a pas de dépendance, et `{ unbekannt: true }` quand la
 *  dépendance est nommée mais introuvable dans le lot — un lien cassé est un
 *  inconnu, jamais un feu vert. */
export function abhaengigkeit(t, todos) {
  const ziel = text(t && t.abhaengigVon);
  if (!ziel) return null;
  if (!Array.isArray(todos)) return { id: ziel, unbekannt: true, offen: null };
  const andere = todos.find((x) => x && text(x.id) === ziel);
  if (!andere) return { id: ziel, unbekannt: true, offen: null };
  const geschlossen = ["erledigt", "geprueft", "storniert", "verworfen"];
  return {
    id: ziel, unbekannt: false, titel: andere.titel || null,
    status: andere.status || "offen",
    offen: !geschlossen.includes(andere.status),
  };
}

// ------------------------------------------------------------
//  ③ LA GARDE DE RÔLE, FERMÉE
// ------------------------------------------------------------
/** Les trois pas qui JUGENT : rendre compte, clore, rendre à compléter. */
export const AUFGABE_URTEIL = Object.freeze(["erledigt", "geprueft", "unzureichend"]);

/** La rolle qui pousse la porte : celle qu'on nomme, sinon celle de la
 *  session. Hors session, chaîne vide — et la garde se tait, comme
 *  `lib/torwache.js` (« ajouter cette garde ne retire rien à personne »). */
export function urteilRolle(rolle) {
  const genannt = text(rolle);
  if (genannt) return genannt;
  const a = verlaufAkteur();
  return text(a && a.drole);
}

/** Qui a rendu compte en dernier — la rolle si elle a été nommée, sinon la
 *  personne. Lu dans l'histoire de la tâche, donc jamais contournable en
 *  taisant un argument. */
export function melderDerErledigung(t) {
  const lauf = (t && Array.isArray(t.statusVerlauf)) ? t.statusVerlauf : [];
  for (let i = lauf.length - 1; i >= 0; i--) {
    const e = lauf[i];
    if (e && e.nach === "erledigt") {
      return { rolle: text(e.rolle), person: text(e.wer) };
    }
  }
  return { rolle: "", person: "" };
}

/** Celui qui a donné la tâche la porte-t-il lui-même ? Alors il n'y a
 *  personne d'autre pour signer, et la porte le laisse passer. */
export function poseurIstTraeger(t) {
  const p = text(aufgabePoseur(t));
  return !!p && p === text(t && t.besitzerRolle);
}

/** L'unique juge de tous les refus d'un changement de statut — `null` ou le
 *  motif, en clair. Un refus sans motif n'est pas un refus (09.08).
 *
 *  `rolle` est DÉJÀ résolue par l'appelant (`urteilRolle`), pour que cette
 *  fonction reste pure et rejouable au banc. */
export function aufgabeStatusFehler(t, {
  status, rolle = "", wer = "", nachbesserung = "",
  blockGrund = undefined, nachweis = undefined, todos = null, grund = "", konto = "" } = {}) {
  if (!TODO_STATUS.includes(status)) return "Unbekannter Status";
  if (!t) return "Aufgabe nicht gefunden";
  const r = text(rolle);

  // — 27.10.2026 · R3.3, INHABER-ENTSCHEID : geprüft, storniert, verworfen
  //   sont des ÉTATS FINAUX. On n'en sort que par le Wiederöffnen : vers un
  //   état ouvert, avec motif, par GF ou Administrator (sonder.koordination_ueber).
  if (AUFGABE_ENDZUSTAENDE.includes(t.status) && status !== t.status) {
    if (!darfAufgabeWiederoeffnen(r))
      return "Abgeschlossene Aufgabe — wieder öffnen nur durch Geschäftsführung oder Administrator";
    if (!AUFGABE_WIEDEROEFFNEN_ZIELE.includes(status))
      return "Eine abgeschlossene Aufgabe wird nur wieder geöffnet";
    if (!text(grund)) return "Ohne Grund wird keine abgeschlossene Aufgabe wieder geöffnet";
    return null;
  }

  // — le blocage dit pourquoi —
  if (status === "blockiert") {
    const grund = blockGrund === undefined ? text(t.blockGrund) : text(blockGrund);
    if (!grund) return "Ohne Grund wird keine Aufgabe blockiert";
  }

  // — la garde de rôle, quand une rolle est connue —
  if (r) {
    if (status === "erledigt" && !darfAufgabeMelden(t, r))
      return "Nur die zuständige Abteilung kann diese Aufgabe melden";
    if ((status === "geprueft" || status === "unzureichend") && !darfAufgabePruefen(t, r))
      return "Nur wer die Aufgabe gegeben hat, kann sie prüfen"; if (status === "erledigt" && text(konto) && nurDiePerson(t) && text(konto) !== text(t.besitzerId) && !darfAufgabePruefen(t, r)) return "Nur die genannte Person meldet diese Aufgabe"; if (FREMDE_ABTEILUNG_STATUS.includes(status) && fremdeAbteilungGesperrt(t, r)) return "Nur die zuständige Abteilung (oder wer die Aufgabe gegeben hat) ändert ihren Stand";   // AUDIT2-1113 A2-gestes-14 et -04 (interrupteurs AUS) : docs/schalter/todo-team-person-allein.md, todo-fremde-abteilung-sperre.md
  }

  // — L'EXÉCUTANT NE SIGNE PAS SA PROPRE ENDABNAHME. Sans argument : la
  //   tâche porte son histoire. L'exception nommée : le poseur qui porte
  //   lui-même la tâche n'a personne d'autre pour signer.
  if ((status === "geprueft" || status === "unzureichend") && !poseurIstTraeger(t)) {
    // ------------------------------------------------------------
    //  BUGS-947 S193-1 — LA GARDE DU « JUGE ET PARTIE » AVAIT UN TROU AU
    //  MILIEU.
    //
    //  Deux lectures, et chacune exigeait que l'AUTRE soit muette :
    //  `gleicheRolle` demandait les deux roles, `gleichePerson` demandait les
    //  deux roles VIDES. Entre les deux, le cas le plus banal de la maison
    //  tombait dans le vide : la MEME PERSONNE, dont la rolle est connue d'un
    //  cote et pas de l'autre. Un homme qui signe « erledigt » depuis son
    //  profil `buero` et revient signer l'Endabnahme sans que l'ecran nomme
    //  sa rolle (`r` vide) donnait `gleicheRolle = false` (il manque une
    //  rolle) ET `gleichePerson = false` (une rolle est presente) : la garde
    //  rendait `null`, et il validait son propre travail.
    //
    //  CE QUI TRANCHE : LA CAPACITE QUAND ELLE EST NOMMEE, LA PERSONNE QUAND
    //  ELLE NE L'EST PAS.
    //
    //  La maison autorise explicitement qu'un MEME homme rende compte pour son
    //  Abteilung puis juge comme Teamleiter : ce sont deux capacites
    //  distinctes, et le banc `agenten-aufgabe-rueckmeldung-pruefung` le
    //  mesure pour les quatorze Abteilungen, avec le meme nom des deux cotes.
    //  Refuser sur le seul nom — ce que le rapport d'audit proposait — casse
    //  ce cycle-la pour toute la maison. Deux roles NOMMES et DIFFERENTS
    //  restent donc deux roles.
    //
    //  Mais des qu'une des deux capacites n'est PAS nommee, plus rien ne les
    //  distingue, et c'est le nom qui doit trancher : sinon l'homme qui signe
    //  « erledigt » depuis `buero` revient sans rolle et valide son propre
    //  travail, par le trou exact que ce defaut nomme.
    // ------------------------------------------------------------
    const m = melderDerErledigung(t);
    const richter = { rolle: r, person: text(wer) };
    const gleicheRolle = !!m.rolle && !!richter.rolle && m.rolle === richter.rolle;
    const gleichePerson = (!m.rolle || !richter.rolle)
      && !!m.person && m.person === richter.person;
    if (gleicheRolle || gleichePerson)
      return "Wer eine Aufgabe gemeldet hat, prüft sie nicht selbst";
  }

  // — le renvoi motivé (règle du 04.09, inchangée) —
  if (status === "unzureichend" && !text(nachbesserung))
    return "Ohne Angabe, was nachzubessern ist, geht die Aufgabe nicht zurück";

  // — la fin exige ce que la tâche a annoncé, et rien d'autre —
  if (status === "erledigt") {
    if (nachweisPflichtig(t)) {
      const nw = nachweis === undefined ? text(t.nachweis) : text(nachweis);
      if (!nw) return "Diese Aufgabe verlangt einen Nachweis der Erledigung";
    }
    const ab = abhaengigkeit(t, todos);
    if (ab && ab.unbekannt) return "Die Aufgabe, von der diese abhängt, ist nicht auffindbar";
    if (ab && ab.offen) return "Zuerst die Aufgabe abschließen, von der diese abhängt";
  }
  return null;
}

// ------------------------------------------------------------
//  ④ LES RAPPELS — AUX SEULES PERSONNES CONCERNÉES, SANS DOUBLON
// ------------------------------------------------------------
/** L'identifiant STABLE de la cloche de rappel d'une tâche. Stable par
 *  TÂCHE, pas par jour : `todoLoeschen` doit pouvoir la retirer sans savoir
 *  quel jour elle est partie. Le jour vit dans le contenu. */
export const erinnerungsId = (aufgabeId) => `aufgabe:${text(aufgabeId)}:erinnerung`;

/** Les tâches qui méritent un rappel aujourd'hui : OUVERTES, portées par
 *  quelqu'un, et dont la Frist OPPOSABLE est atteinte ou dépassée.
 *  Pas de porteur, pas de rappel : on ne réveille personne au hasard. */
export function erinnerungsFaellige(todos, now = new Date()) {
  const heute = isoDay(now instanceof Date ? now : new Date(now));
  const offen = ["offen", "zugewiesen", "in_arbeit", "blockiert", "unzureichend"];
  return (todos || []).filter((t) => {
    if (!t || !offen.includes(t.status)) return false;
    if (!t.besitzerRolle && !t.besitzerId) return false;
    const frist = massgeblicheFrist(t);
    if (!frist) return false;
    const tag = isoDay(new Date(frist));
    return !!tag && tag <= heute;
  });
}

// ------------------------------------------------------------
//  T11 · 24.10.2026 — L'ADRESSE SE VALIDE À L'ÉMISSION.
//
//  MESURÉ (docs/RENDUS/divergenzmarken-24-10.md, § ②) : trois cloches de
//  production portent une adresse `dispo:<drole>` qui n'a jamais existé —
//  `dispo:ln`, alors que le profil réel de la matrice est `lnb`. Cette ligne
//  était le chemin nommé par la mesure : l'adresse se fabriquait depuis
//  `t.besitzerRolle`, un champ STOCKÉ, sans jamais le revalider contre
//  `DISPO_ALLOW` au moment d'émettre. Un profil renommé ou retiré après coup
//  y restait figé pour toujours, et la cloche partait « livrée à personne » —
//  le pire cas, parce que tout paraît fonctionner.
//
//  CE N'EST PAS DEVINER UN DESTINATAIRE. La maison interdit de corriger une
//  adresse en inventant qui elle visait (`pruefeEmpfaenger`). Ici on
//  n'invente rien : le porteur de la tâche est déjà écrit à côté
//  (`besitzerId`), et c'est LUI qu'on prévient quand son Abteilung n'existe
//  pas. Le repli est le chemin que la maison emploie déjà pour une tâche
//  confiée à une personne plutôt qu'à un métier.
//
//  ET SI NI L'UN NI L'AUTRE N'EST ADRESSABLE, la tâche ne sonne plus du tout.
//  Une cloche qui n'atteint personne est pire qu'une cloche absente : elle
//  gonfle un compteur, se range dans une liste que personne ne vide, et fait
//  croire que quelqu'un a été prévenu. Le silence, lui, se NOMME —
//  `console.warn`, comme `pruefeEmpfaenger` à l'autre bout.
// ------------------------------------------------------------
export function erinnerungsAdresse(t) {
  const rolle = text(t && t.besitzerRolle);
  if (rolle && istProfil(rolle)) return "dispo:" + rolle;
  const id = text(t && t.besitzerId);
  if (id) return "konto:" + id;
  if (rolle) console.warn(`[aufgabe] Rolle „${rolle}" ist kein Profil und die Aufgabe hat keinen Besitzer — keine Erinnerung`, t && t.id);
  return null;
}

/** Les rappels à envoyer — un par tâche, adressé au SEUL porteur.
 *  Le contenu ne bouge pas dans la journée : deux ouvertures de l'app
 *  rendent donc un seul rappel (`meldungUnveraendert`). */
export function aufgabenErinnerungen(todos, now = new Date()) {
  const heute = isoDay(now instanceof Date ? now : new Date(now));
  return erinnerungsFaellige(todos, now).filter((t) => erinnerungsAdresse(t)).map((t) => {
    const frist = massgeblicheFrist(t);
    const fristTag = isoDay(new Date(frist));
    const spaet = fristTag < heute;
    return {
      id: erinnerungsId(t.id),
      art: "dispo",
      an: erinnerungsAdresse(t),
      typ: "aufgabe_erinnerung",
      prioritaet: spaet ? "warn" : "info", titel: spaet ? "Aufgabe überfällig" : "Aufgabe heute fällig",   // audit REST 28.11 : sans titre le serveur posait « Benachrichtigung » ; même titre que le rappel serveur (T44)
      // Le TEXTE porte le jour : c'est lui qui change quand le jour change,
      // et c'est ce qui fait qu'un rappel de la veille ne repart pas muet.
      text: spaet
        ? `Aufgabe überfällig seit ${fristTag.split("-").reverse().join(".")}: ${text(t.titel)}`
        : `Aufgabe heute fällig: ${text(t.titel)}`,
      ziel: { view: "todos" },
      aufgabeId: t.id,
      tag: heute,
    };
  });
}

// ------------------------------------------------------------
//  LES FILTRES ENREGISTRABLES DE L'ÉCRAN (update 8).
//
//  Six filtres nommés par le concept, et pas un de plus. Ils vivent ici
//  parce qu'un banc doit pouvoir les jouer sans rendre l'écran — et parce
//  que le compteur du panneau et sa liste doivent lire la MÊME règle.
// ------------------------------------------------------------
// ------------------------------------------------------------
//  LES SIX FILTRES DU CONCEPT — ET LEURS DEUX NATURES.
//
//  Quatre sont des INTERRUPTEURS : on les allume, ils retranchent. Deux sont
//  des TEXTES : « chantier » et « responsable » ne se cochent pas, ils se
//  tapent. Les confondre coûte cher et silencieusement — une bascule qui
//  range `true` dans un filtre de texte cherche les tâches dont le chantier
//  s'appelle « true », et l'écran répond « aucun résultat » sans mentir tout
//  à fait : il a bien cherché, il a cherché le mauvais mot. `art` porte donc
//  la nature, une fois, et l'écran comme le filtre la lisent ici.
// ------------------------------------------------------------
export const AUFGABE_FILTER = Object.freeze([
  Object.freeze({ id: "meine", label: "Meine", art: "schalter" }),
  Object.freeze({ id: "ueberfaellig", label: "Überfällig", art: "schalter" }),
  Object.freeze({ id: "blockiert", label: "Blockiert", art: "schalter" }),
  Object.freeze({ id: "zu_pruefen", label: "Zu prüfen", art: "schalter" }),
  Object.freeze({ id: "baustelle", label: "Baustelle", art: "text" }),
  Object.freeze({ id: "verantwortlich", label: "Verantwortlich", art: "text" }),
]);

/** Les quatre qui se cochent, et les deux qui se tapent. */
export const FILTER_SCHALTER = Object.freeze(
  AUFGABE_FILTER.filter((f) => f.art === "schalter").map((f) => f.id));
export const FILTER_TEXT = Object.freeze(
  AUFGABE_FILTER.filter((f) => f.art === "text").map((f) => f.id));

// ------------------------------------------------------------
//  LES SIX COMMANDES DE L'ÉCRAN, DÉCLARÉES UNE FOIS — et ici, pas dans le
//  composant : une constante exportée depuis un fichier de composants casse
//  le rechargement à chaud, et surtout un banc doit pouvoir jouer les six
//  commandes sans rendre un seul pixel.
//
//  `braucht` dit ce que la commande demande AVANT d'agir : rien, un motif,
//  une preuve, une Abteilung. L'écran n'en déduit aucune règle — il ouvre le
//  champ, et c'est `aufgabeStatusFehler` qui dit si le geste passe.
// ------------------------------------------------------------
export const BEFEHLE = Object.freeze([
  Object.freeze({ id: "zuweisen", label: "Zuweisen", anker: "aufgabe-panel-zuweisen", braucht: "rolle", status: null }),
  Object.freeze({ id: "starten", label: "Starten", anker: "aufgabe-panel-starten", braucht: null, status: "in_arbeit" }),
  Object.freeze({ id: "blockieren", label: "Blockieren", anker: "aufgabe-panel-blockieren", braucht: "blockGrund", status: "blockiert" }),
  Object.freeze({ id: "erledigen", label: "Erledigen", anker: "aufgabe-panel-erledigen", braucht: "nachweis", status: "erledigt" }),
  Object.freeze({ id: "zurueckgeben", label: "Zur Nachbesserung", anker: "aufgabe-panel-zurueckgeben", braucht: "nachbesserung", status: "unzureichend" }),
  Object.freeze({ id: "pruefen", label: "Prüfen", anker: "aufgabe-panel-pruefen", braucht: null, status: "geprueft" }),
]);

// 27.10.2026 · R3.3, Inhaber-Entscheid — la SEULE commande d'une tâche close
// (geprüft, storniert, verworfen) : la rouvrir, avec motif, réservée à la GF
// et à l'Administrator (`darfAufgabeWiederoeffnen`). Hors de `BEFEHLE` : ce
// n'est pas un pas du cycle, c'est la sortie d'un état final.
export const WIEDEROEFFNEN_BEFEHL = Object.freeze({ id: "wiederoeffnen",
  label: "Wieder öffnen", anker: "aufgabe-panel-wiederoeffnen", braucht: "grund", status: "offen" });

/** Les commandes que le panneau offre pour CETTE tâche et CE profil : le cycle
 *  tant qu'elle est ouverte ; close, seulement le Wiederöffnen, et seulement
 *  pour qui en a le droit. */
export function befehleFuer(t, rolle) {
  if (t && AUFGABE_ENDZUSTAENDE.includes(t.status))
    return darfAufgabeWiederoeffnen(text(rolle)) ? [WIEDEROEFFNEN_BEFEHL] : []; if (fremdeAbteilungGesperrt(t, text(rolle))) return BEFEHLE.filter((b) => b.id === "zuweisen");   // AUDIT2-1113 A2-gestes-04 (interrupteur AUS) : une autre Abteilung ne voit que « Zuweisen » (D1 du 11.11)
  return BEFEHLE;
}

/** Ce que la commande enverra à la porte, avec ce que l'écran a saisi. */
export function befehlsNutzlast(befehl, eingabe) {
  const b = befehl || {};
  if (b.braucht === "grund") return { grund: text(eingabe) };
  if (b.braucht === "blockGrund") return { blockGrund: text(eingabe) };
  if (b.braucht === "nachbesserung") return { nachbesserung: text(eingabe) };
  if (b.braucht === "nachweis") return { nachweis: text(eingabe) };
  return {};
}

// ------------------------------------------------------------
//  LES FILTRES ENREGISTRÉS — SUR L'APPAREIL, DANS UNE FAMILLE CONNUE.
//
//  Un filtre retenu est une COMMODITÉ, pas une décision : le perdre coûte un
//  clic, pas le choix de quelqu'un. Il n'a donc rien à faire dans
//  `josan:anzeige` — dont l'écrivain (`lokaleAnzeigeSchreiben`) ne garde que
//  les cinq champs d'affichage et effacerait tout le reste au premier
//  changement de thème. Le préfixe `app:` est celui que
//  `geraete-schluessel.js` range déjà du côté des copies : la diagnose le
//  connaît, et « App-Cache leeren » a le droit de l'emporter.
//
//  Toute lecture et toute écriture sont sous `try` : en navigation privée,
//  avec les données de site bloquées ou pendant une capture, l'accès JETTE.
//  L'écran doit rendre correctement sans cette clé.
// ------------------------------------------------------------
export const FILTER_KEY = "app:aufgabenfilter";

export function filterLesen() {
  try {
    const roh = globalThis.localStorage && globalThis.localStorage.getItem(FILTER_KEY);
    const o = roh ? JSON.parse(roh) : null;
    if (!o || typeof o !== "object") return {};
    const aus = {};
    for (const f of AUFGABE_FILTER) if (o[f.id] != null) aus[f.id] = o[f.id];
    return aus;
  } catch { return {}; }
}

export function filterSchreiben(w) {
  try {
    const o = {};
    for (const f of AUFGABE_FILTER) if (w && w[f.id]) o[f.id] = w[f.id];
    globalThis.localStorage.setItem(FILTER_KEY, JSON.stringify(o));
    return true;
  } catch { return false; }
}

/** Applique les filtres du panneau. `wahl` = { meine, ueberfaellig,
 *  blockiert, zu_pruefen, baustelle, verantwortlich, suche }. Un filtre
 *  absent ne filtre rien ; aucun ne se combine par surprise. */
export function aufgabenFiltern(todos, wahl = {}, { rolle = "", id = "", now = new Date() } = {}) {
  const jetzt = now instanceof Date ? now : new Date(now);
  // UN FILTRE DE TEXTE NE LIT QUE DU TEXTE. Un booléen qui arriverait ici —
  // une bascule d'écran branchée par erreur sur « chantier » — chercherait
  // les tâches dont le chantier contient « true », et la liste se viderait
  // sans qu'aucune erreur ne soit levée.
  const alsText = (v) => (typeof v === "string" ? text(v).toLowerCase() : "");
  const suche = alsText(wahl.suche);
  const bau = alsText(wahl.baustelle);
  const verant = alsText(wahl.verantwortlich);
  return (todos || []).filter((t) => {
    if (!t) return false;
    if (wahl.meine && !((rolle && t.besitzerRolle === rolle && !nurDiePerson(t)) || (id && t.besitzerId === id)))   // AUDIT2-1113 A2-gestes-14 (AUS)
      return false;
    // BUGS-947 S193-2 — ce filtre comparait l'horodatage de l'echeance a
    // l'instant present. Une echeance nee d'un champ date dort en minuit UTC,
    // donc 02:00 a Berlin : la bascule « uberfallig » ramassait des taches
    // dues LE JOUR MEME des 02:01. Le retard a une seule autorite dans la
    // maison, `istUeberfaellig` (koordination/logic.js), et elle compare des
    // jours de Berlin. On l'appelle au lieu de re-ecrire la regle ici — une
    // seconde definition du retard divergerait de la premiere.
    if (wahl.ueberfaellig && !istUeberfaellig(t, jetzt)) return false;
    if (wahl.blockiert && t.status !== "blockiert") return false;
    if (wahl.zu_pruefen && t.status !== "erledigt") return false;
    if (bau && !text(t.baustelle).toLowerCase().includes(bau)) return false;
    if (verant && !(text(t.besitzerName).toLowerCase().includes(verant)
      || text(t.besitzerRolle).toLowerCase().includes(verant) || text(DROLE_LABEL[t.besitzerRolle]).toLowerCase().includes(verant))) return false;
    if (suche) {
      const heu = [t.titel, t.beschreibung, t.baustelle, t.besitzerName, t.sid,
        t.blockGrund, t.nachweis, DROLE_LABEL[t.besitzerRolle]].map((v) => text(v).toLowerCase()).join(" ");
      if (!heu.includes(suche)) return false;
    }
    return true;
  });
}

// ------------------------------------------------------------
//  MOD-TODO 1 (11.11.2026) — « ZUWEISEN » DU PANNEAU ÉTAIT TOUJOURS REFUSÉ.
//
//  Le panneau envoyait à `todoSpeichern` un patch SANS titre
//  (`{ id, besitzerRolle, quelle, gesetztVon, status }`). La porte juge tout
//  ce qu'elle reçoit par `todoFehler`, dont la première règle est « Titel ist
//  Pflicht » : chaque attribution depuis le panneau finissait en toast rouge,
//  pour tous les profils. Et un patch qui n'aurait porté que le titre aurait
//  EFFACÉ la description (`beschreibung: clean(t.beschreibung) || null`).
//
//  Ce que le geste envoie est donc bâti ICI, une fois, et le banc le joue par
//  la vraie porte : le titre et la description de la tâche voyagent avec
//  l'attribution. Et quand l'Abteilung CHANGE, la personne nommée de
//  l'ancienne ne reste pas porteuse d'une tâche qui n'est plus chez elle —
//  sinon le panneau continuerait d'afficher son nom sous « Verantwortlich »,
//  et l'attribution ne se verrait nulle part.
// ------------------------------------------------------------
export function zuweisungsNutzlast(t, rolle, profil = "") {
  const x = t || {};
  const ziel = text(rolle);
  const wechsel = ziel !== text(x.besitzerRolle);
  return {
    id: x.id, titel: x.titel, beschreibung: x.beschreibung || null,
    besitzerRolle: ziel, quelle: "zugewiesen", gesetztVon: text(profil) || null,
    status: x.status === "offen" ? "zugewiesen" : x.status,
    ...(wechsel ? { besitzerId: null, besitzerName: null, organisationStatus: null, organisationDeadline: null, ...(["in_arbeit", "blockiert", "unzureichend"].includes(x.status) ? { status: "zugewiesen", blockGrund: null } : {}) } : {}),   // AUDIT2-1113 A2-gestes-09 : la nouvelle Abteilung n'hérite ni de la Frist promise par l'ancienne, ni de son stand
  };
}

// AUDIT2-1113 · A2-gestes-04 — UNE AUTRE ABTEILUNG NE CHANGE PAS LE STAND D'UNE TÂCHE QUI N'EST PAS LA SIENNE.
// La garde de rôle ne couvrait que erledigt / geprueft / unzureichend : « Starten », « Blockieren » ou « Offen »
// d'un profil étranger passaient, et `todoStatus` effaçait `erledigtAm` d'un travail rendu. Sous l'interrupteur
// `todo:fremde_abteilung_sperre` (AUS = la prod d'aujourd'hui) : seuls l'Abteilung porteuse, le poseur et
// `sonder.koordination_ueber` (darfAufgabeMelden / darfAufgabePruefen) le font. Fiche : docs/schalter/todo-fremde-abteilung-sperre.md.
export const FREMDE_ABTEILUNG_SCHALTER = "todo:fremde_abteilung_sperre";
const FREMDE_ABTEILUNG_STATUS = ["offen", "zugewiesen", "in_arbeit", "blockiert"];
export function fremdeAbteilungGesperrt(t, rolle) {
  const r = text(rolle);
  if (!t || !r) return false;
  let an = false; try { an = schalterAn(FREMDE_ABTEILUNG_SCHALTER); } catch { an = false; }
  if (!an) return false;
  return !darfAufgabeMelden(t, r) && !darfAufgabePruefen(t, r);
}
