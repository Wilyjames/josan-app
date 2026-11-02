// ============================================================
//  Bloc 3 (mission 48) — la trace du CHANGEMENT DE STATUT d'une Schicht.
//
//  « Le Verlauf doit enregistrer : ancien statut ; nouveau statut ;
//    personne responsable ; date ; heure ; motif. »
//
//  Les statuts eux-mêmes restent INTACTS (Wortlaut 53/54) — ce module ne
//  fait qu'écrire l'acte au Verlauf central (lib/verlauf.js). La personne
//  responsable et son rôle viennent de l'acteur de session (Bloc 2) quand
//  l'appelant ne les passe pas ; date+heure sont le ts de l'entrée.
// ============================================================
import { logEreignis } from "./verlauf.js";
import { isoDay, dayDate } from "./dates.js";

/** Écrit l'acte « statut changé » — best-effort, ne bloque jamais la saisie.
 *  `week` = semaine dépliée (tag, monday, blocks) ; `bi`/`d` = bloc/jour. */
export function schichtStatusSpur({ week, bi, d, alt, neu, grund = null, akteur, rolle }) {
  const b = week && week.blocks && week.blocks[bi];
  return logEreignis({
    domaene: "planung", aktion: "schicht_status_geaendert",
    akteur, rolle,
    vorher: alt || "geplant", nachher: neu || "geplant",
    grund: grund || null,
    ref: {
      weekTag: week && week.tag, bi, tag: d,
      baustelle: (b && ((b.titles || [])[d] || (b.titles || []).find(Boolean) || b.addr)) || "—",
      datum: week && week.monday ? isoDay(dayDate(week.monday, d)) : null,
    },
  });
}
