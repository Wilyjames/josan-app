// ============================================================
//  M13 · 05.12.2026 · AUDIT TODO (relance M3 07:55Z, ordre de la propriétaire) — « Meine Aufgaben » sous la carte de prod.
//  Même langage que le format LN (cahier M3 DESIGN-PROJEKTE-LN-1204) : pas de MAJUSCULES, pas d'italique, icônes au trait
//  (TodoIc, une taille, alignées sur le texte), puces et bouton sur la ligne du titre aussi à 390.
//  Portée : l'écran « Meine Aufgaben » seulement (`.kf-lt[data-anker="todos"]`). Jetons seuls : aucun hex, aucun rgba,
//  aucun !important, aucune position fixe ou collante, aucun z-index, aucun transform.
// ============================================================
const T = '.kf-lt[data-anker="todos"]';
export const TODO_MODUL_CSS = `
${T} .lbl{text-transform:none;letter-spacing:normal;font-size:var(--t-klein)}
${T} .kf-item-g{font-style:normal}
${T} .td-ic{display:inline-flex;align-items:center;vertical-align:-.15em;margin-inline-end:.3em;color:var(--tx-muted)}
${T} .td-ic>svg{width:1.1em;height:1.1em}
${T} :is(.kf-chip,button,.on)>.td-ic{color:currentColor}
${T} .kf-item-h>.kf-item-t{display:inline-flex;align-items:baseline;gap:0;min-width:0}
@media (max-width:640px){
${T} .kf-item-h>.kf-item-t{flex:1 1 100%}
${T} .kf-item-h>.grow{display:none}
${T} .kf-item-h{column-gap:var(--sp-1)}
${T} .kf-item-h>button.sm{padding-inline:var(--sp-2)}
}
`;
