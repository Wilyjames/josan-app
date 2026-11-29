// ============================================================
//  M3 c3ox (29.11.2026) — LE JOUR GRAVÉ DANS UNE KENNUNG NEUVE (NK-…, AM-…).
//
//  Avant : `am.slice(0, 10)`, le jour UTC. Une NK saisie à 00:30 à Berlin le
//  29.11 recevait `NK-20261128-…`, alors que sa date affichée
//  (`berlinTag(n.erfasstAm)`) dit 29.11. Désormais : le JOUR DE BERLIN.
//
//  SEULES LES KENNUNGEN NEUVES. Aucune Kennung existante n'est relue ni
//  réécrite : la fonction ne sert qu'à la naissance (nichtkonformitaeten.js
//  `erfassen`, data/repositories/auditMappe.js `anlegen`).
//
//  POURQUOI AUCUNE COLLISION. Le suffixe n'est PAS un compteur par jour : c'est
//  le rang dans le registre entier (NK : longueur + 1 ; AM : le numéro du
//  serveur, une seule suite sans jour, ou longueur + 1 en repli). Deux
//  Kennungen qui se voient ont deux rangs différents, quel que soit le jour
//  devant. Le serveur (nummer_ziehen, 20261111107000) ne lit aucun jour.
//
//  LES FORMES :
//   · un instant avec heure : le jour de Berlin (Intl, `berlinTag`) ;
//   · un instant SANS fuseau : lu en UTC (on ajoute « Z »), comme partout ;
//   · un jour seul « AAAA-MM-JJ » : inchangé ;
//   · tout le reste (illisible) : EXACTEMENT l'ancien calcul,
//     `am.slice(0, 10).replace(/-/g, "")` (qui jette sur un non-texte, comme hier).
// ============================================================
import { berlinTag } from "../dates.js";

const MIT_UHRZEIT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
const MIT_ZONE = /(Z|[+-]\d{2}(:?\d{2})?)$/i;
const TAG = /^\d{4}-\d{2}-\d{2}$/;

/** « AAAAMMJJ » : le jour de Berlin de l'instant `am`, pour une Kennung neuve. */
export function kennungsTag(am) {
  const s = typeof am === "string" ? am.trim() : "";
  if (MIT_UHRZEIT.test(s)) {
    const b = berlinTag(MIT_ZONE.test(s) ? s : s + "Z");
    if (TAG.test(b)) return b.replace(/-/g, "");
  }
  return am.slice(0, 10).replace(/-/g, "");   // jour seul, illisible : l'ancien calcul, à l'octet
}
