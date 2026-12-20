// ============================================================
//  22.11.2026 · M3.w10e (n°1047) — LA LECTURE DE lohn:gruppe_maid_1122, SANS IMPORT DE src/data.
//  lohnGruppeMaId.js importait `schalterAn` de backendFlag.js : le graphe statique de l'edge ks-schaetz-waechter
//  (verbrauchSchaetzung → … → lohn/logic.js → lohnGruppeMaId.js) atteignait un module du navigateur (banc t40).
//  Comme lib/lohnEntscheide1111.js : ce module reste PUR ; backendFlag.js y inscrit son lecteur au chargement.
//  Sans lecteur (edge, Deno) : AUS — la valeur que l'edge lisait déjà (pas de carte des interrupteurs là-bas).
// ============================================================
let LESER = null;

/** backendFlag.js : `(cle) => boolean`. */
export function lohnGruppeQuelleSetzen(fn) { LESER = typeof fn === "function" ? fn : null; }

/** Le lecteur inscrit, appelé AU MÊME MOMENT qu'avant (à chaque question) ; sans lecteur ou s'il jette : false. */
export function lohnGruppeSchalterLesen(cle) {
  if (!LESER) return false;
  try { return LESER(cle) === true; } catch { return false; }
}
