// PLANSPIEL-FASSUNG, DIRECT (K3, 23.12.2026) — les clés du magasin qu'un Teil lit, sous les deux noms que l'hôte annonce (host/horchen.js).
// `app_state#<clé>` : la sonnette de l'app. `kv_zeilen#<clé>` : la même clé dont les lignes vivent dans une table ; l'hôte la relit aussi toutes les 5 min.
// Nommer « app_state » OU « kv_zeilen » tout entier fait relire le Teil à chaque clé qui bouge, même un message de chat : les deux sont donc à nommer ainsi.
// Les clés lues se relèvent avec scripts/planspiel-direkt-1223/lese-spur.mjs. Une famille s'écrit avec une étoile : 'plan:*'.
export const magasin = (schluessel) => schluessel.flatMap((k) => ['app_state#' + k, 'kv_zeilen#' + k])
/** Seulement la sonnette : pour un Teil qui ne se relit pas toutes les 5 min. */
export const glocke = (schluessel) => schluessel.map((k) => 'app_state#' + k)
