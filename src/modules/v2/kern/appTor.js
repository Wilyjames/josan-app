// ============================================================
//  V2 · KERN · appTor.js (QUELLEN, A61, 19.12.2026) — LA PORTE COMMUNE vers l'app, pour couper les chaînes V2 → paie.
//  Constat A61 (docs/plan-1217/audit/A61-KEINE-PAIE-JSX.md) : src/supabase.js et lib/roles.js atteignent la paie ; un écran V2
//  qui les importe (même à la demande) l'atteint aussi. Ici : AUCUN import. Ce sont les modules de l'app, HORS V2, toujours
//  chargés, qui se DÉPOSENT eux-mêmes (une ligne complétée chacun) :
//   · src/supabase.js            → { supabase: () => client } ;
//   · components/FaulerBildschirm.jsx → { faul } (le chargeur d'écran, déjà dans le morceau d'entrée).
//  Règle COORD : une logique qui tire woche.js dépose des RÉSULTATS, jamais des fonctions.
//  Porte vide (banc, module de l'app pas encore chargé) → null : l'appelant fait ce qu'il fait sans base.
// ============================================================
let TOR = Object.create(null);

/** Dépôt par un module de l'app (hors V2). Clés connues : supabase (fonction → client), faul (fonction). */
export function appTorSetzen(teile) {
  try { if (teile && typeof teile === "object") for (const k of Object.keys(teile)) TOR[k] = teile[k]; } catch { /* rien */ }
}
export const appTorTeil = (name) => (Object.prototype.hasOwnProperty.call(TOR, name) ? TOR[name] : null);

/** Le client de la base, s'il a été déposé ; sinon null (jamais d'import ici). */
export function appSupabase() {
  try { const f = appTorTeil("supabase"); return typeof f === "function" ? f() || null : null; } catch { return null; }
}

export function _appTorLeeren() { TOR = Object.create(null); }
