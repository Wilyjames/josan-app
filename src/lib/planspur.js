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
import { problemAufgehoben, erledigteProblemNotifs } from "../modules/notifications/problemAufgehoben.js";   // L1 : statique (un import dynamique faisait un 141e asset, MAX_ASSETS 140 de public/sw.js)

/** Écrit l'acte « statut changé » — best-effort, ne bloque jamais la saisie.
 *  `week` = semaine dépliée (tag, monday, blocks) ; `bi`/`d` = bloc/jour. */
export function schichtStatusSpur({ week, bi, d, alt, neu, grund = null, akteur, rolle }) {
  const b = week && week.blocks && week.blocks[bi];
  const retrait = problemEskalationZurueckziehen({ week, bi, d, alt, neu });   // L1 · 30.11 (C04) : best-effort, ne bloque jamais la trace
  const spur = logEreignis({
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
  return retrait ? Promise.all([spur, retrait]).then(([r]) => r) : spur;   // L1 : la promesse rendue reste celle de la trace
}

// ============================================================
//  L1 · 30.11.2026 (audit des circuits, C04) — LA SORTIE DE « PROBLEM ».
//  Chaque changement de statut d'une Schicht passe ici (App.jsx, `setDay`,
//  « 3) Les effets de bord »). Quand la Schicht QUITTE « Problem » sans être
//  annulée (Erfolgreich, retour à geplant), l'escalade `schicht_problem` de la
//  Teamleitung, posée par le passage à « Problem », est devenue sans objet :
//  on la retire, avec le ciblage exact de la Schicht (semaine + bloc + jour),
//  comme la purge du storno (n°187) le fait déjà. Best-effort et jamais
//  bloquant : la saisie et sa trace ne dépendent pas de la cloche.
//  Rend la promesse du retrait (les bancs l'attendent), ou null.
// ============================================================
export function problemEskalationZurueckziehen({ week, bi, d, alt, neu }) {
  if (!week || week.tag == null || bi == null || d == null) return null;
  return (async () => {
    if (!problemAufgehoben(alt, neu)) return { entfernt: 0 };
    const { notificationsRepository } = await import("../modules/notifications/repository.js");
    const liste = await notificationsRepository.list({ art: "dispo", drole: "teamleiter" });
    const ids = erledigteProblemNotifs(liste, { weekTag: week.tag, block: bi, tag: d });
    const r = ids.length ? await notificationsRepository.zurueckziehenAlle(ids) : { entfernt: 0 };
    try { const { queryClient } = await import("../data/queryClient.js"); queryClient.invalidateQueries({ queryKey: ["notifications"] }); } catch { /* hors React */ }
    return r;
  })().catch((e) => { console.warn("[plan] Problem-Eskalation zurückziehen", e); return null; });
}
