// ============================================================
//  23.10.2026 · TRAIN 5 — LE PRÜFUNGSSCHEIN SUIT LA FONCTION MAISON.
//
//  L'ORDRE, mot pour mot (le propriétaire, 23.10.2026) : « j'ai également ajouté la
//  fonction scheibensteller..vérifie que ça sort également dans le nachweis et
//  mets également tout ce qu'il faut pour encadrer cette fonction ».
//
//  CE QUE n451 AVAIT MESURÉ (24.09), ET LAISSÉ OUVERT À DESSEIN : les onze
//  Prüfungsscheine STANDARD sont calculés UNE FOIS, au chargement de
//  repository.js, sur les treize fonctions du Nachweis. Une fonction réglée
//  dans la maison (14.09 : « tu dois permettre qu on einstellen les fonction
//  dans l app ») n'en reçoit donc jamais — « il ne manque QUE la décision de
//  créer le type », disait le banc. L'ordre du 23.10 est cette décision, et il
//  rejoint celui du CEO du 11.09 (Wortlaut 190 : « Tu as toutes les fonctions
//  possibles : adapte le blocage et le Prüfungsschein pro Fonction ») : la
//  règle vaut pour TOUTE fonction maison, pas pour la seule Scheibensteller —
//  une règle taillée sur un sigle serait à réécrire à la prochaine fonction.
//
//  LE GESTE : même doctrine que `scheinSiglenNachziehen` (07.10). Pur — il
//  n'écrit rien, l'appelant (`standardTypenSicherstellen`) écrit et trace.
//  Idempotent — un code déjà COUVERT par un type de Prüfung ne reçoit rien,
//  que le type soit vivant, renommé par la maison, ou écrit en ancienne
//  graphie (`funktionsCode` normalise). Un type JETÉ (corbeille, `deletedAt`)
//  est un CHOIX : il ne revient pas — même règle que le semis (« une trace
//  active/corbeille prouve que l'initialisation a déjà eu lieu ; les absences
//  sont alors des choix »).
//
//  POURQUOI CE FICHIER EST NEUF : repository.js est cité 2 605 fois par
//  numéro de ligne dans les docs — il ne reçoit que des remplacements 1:1
//  (même raison que schulungPose.js). Ses dépendances (`pruefungsscheinName`,
//  `PRUEFUNGSSCHEIN_FUSIONEN`, `uid`) entrent en PARAMÈTRES : les importer
//  d'ici ferait un cycle repository ⇄ scheinNachzug.
//
//  CE QUE ÇA NE CHANGE PAS : sous la règle standard `nur_abgelaufen`
//  (verwaltung/logic.js), un type sans papier déposé ne bloque PERSONNE — le
//  type créé ici arme l'encadrement (échéances, blocage pro Funktion dès
//  qu'un papier déposé expire), il ne fige pas l'exploitation. Sous la règle
//  stricte `auch_fehlend`, il bloque comme les onze du semis : c'est la règle
//  que la maison a choisie, pas ce fichier.
// ============================================================
import { FUNKTIONS_KATALOG, EINGEBAUTE_CODES, funktionsCode } from "../../lib/funktionen.js";

/** Les fonctions MAISON du catalogue vivant qui n'ont encore AUCUN type de
 *  Prüfung — ni vivant, ni jeté — reçoivent chacune le leur, dans la forme
 *  exacte du semis v3 (non-Pflicht, [30, 7], la fonction seule).
 *
 *  `dokumentTypen` : les types du magasin (après `scheinSiglenNachziehen`).
 *  `papierkorb`    : les types jetés — un type jeté couvre encore son code.
 *  `deps`          : { name, fusionen, uid } — `pruefungsscheinName`,
 *                    `PRUEFUNGSSCHEIN_FUSIONEN` et `uid` de repository.js.
 *  Rend `{ dokumentTypen, angelegt }` ; `angelegt` vide = rien à écrire. */
export function hausScheineNachziehen(dokumentTypen, papierkorb, deps) {
  const { name, fusionen, uid } = deps || {};
  const liste = Array.isArray(dokumentTypen) ? dokumentTypen : [];
  const korb = Array.isArray(papierkorb) ? papierkorb : [];
  // Les codes déjà couverts par UN type de Prüfung, où qu'il soit : vivant
  // dans la liste, jeté dans la liste (`deletedAt`), ou à la corbeille. La
  // graphie passe par `funktionsCode`, comme la porte la lira (« 500 »,
  // « Scheibensteller » et « 500 SCHEIBENSTELLER » couvrent le même code).
  const gedeckt = new Set();
  for (const t of [...liste, ...korb]) {
    if (!t || t.kategorie !== "pruefung") continue;
    const fns = Array.isArray(t.voraussetzungFuerFunktionen) ? t.voraussetzungFuerFunktionen : [];
    for (const x of fns) { const c = funktionsCode(x); if (c) gedeckt.add(c); }
  }
  const angelegt = [];
  for (const f of FUNKTIONS_KATALOG) {
    // Les treize du Nachweis appartiennent au semis versionné (v3/v4), pas à
    // ce rattrapage ; une fonction ABSORBÉE (SA W, ARB W) n'a pas son papier.
    if (EINGEBAUTE_CODES.includes(f.code)) continue;
    if ((fusionen || {})[f.code]) continue;
    if (gedeckt.has(f.code)) continue;
    angelegt.push({ id: uid(), name: name(f), kategorie: "pruefung", pflicht: false,
      voraussetzungFuerFunktionen: [f.code], warnungTage: [30, 7] });
    gedeckt.add(f.code);
  }
  return { dokumentTypen: angelegt.length ? [...liste, ...angelegt] : liste, angelegt };
}
