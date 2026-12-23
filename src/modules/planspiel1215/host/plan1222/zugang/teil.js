// ============================================================
//  planspiel:zugang_1222 (C2-CSS-RESSOURCEN, compte 2, 22.12.2026, audit du Chef AU-11.2) — à 320 px : les six questions tiennent
//  dans la barre au lieu de couper « Einstellen », « diese Woche » ne chevauche plus la date, « Karte » ne
//  recouvre plus « Planspiel » ; texte à 200 % : la croix d'un panneau n'est plus sous l'en-tête. Feuille de style seule. Demande aussi planspiel:plan_konzept_1222 (la ville 1222).
//  AUS : rien n'est posé, une feuille posée avant est retirée.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";

export const ZUGANG_SCHALTER = "planspiel:zugang_1222";
export const ZUGANG_ID = "ps1215-plan1222-zugang";
const U = "html:root body .ps1215-tor";
export const ZUGANG_CSS = [
  // la barre des modes (ville-modi, K12) : sa propre ligne, entière ; dès 64 rem à droite de « Seit deinem letzten Blick »
  `html:root body .ps1215 .pl-kopf>.vm-leiste{grid-column:1/-1!important;width:100%}`,
  `html:root body .ps1215 .pl-kopf .vm-modi{flex-wrap:wrap;overflow:visible}`,
  `@media (min-width:64rem){html:root body .ps1215 .pl-kopf>.vm-leiste{grid-row:2!important;grid-column:2/-1!important}}`,
  `${U} .pl-seite:not([hidden]){z-index:9}`,
  `@media (max-width:22rem){${U} .pl-fragen button{flex:1 1 auto!important;min-width:0!important;padding-inline:0!important}`,
  `${U} .pl-fragen button .kurz{font-size:var(--fs-xs,0.71875rem)!important;letter-spacing:0}`,
  `${U} .zqz-woche{flex-direction:column!important;align-items:center;line-height:1.2;min-width:0}`,
  `${U} .pl-werk button{padding-inline:0.25rem!important;min-width:2.75rem}`,
  `${U} .pp-reiter{flex-wrap:wrap!important;min-width:0}${U} .pp-reiter button{min-width:0;white-space:normal}`,
  `${U} .pp-chips{flex-wrap:wrap!important;min-width:0;max-width:100%}${U} .pp-motorchip{flex:0 1 auto!important;min-width:0!important;max-width:100%;overflow-wrap:anywhere}`,
  `${U} .pl-titel span{overflow-wrap:anywhere;text-overflow:clip!important;white-space:normal!important;-webkit-line-clamp:unset!important}`,
  `${U} .seg2 button,${U} .ps-liste-wahl button{padding-inline:0.25rem}}`,
].join("\n");

export function zugangSetzen({ an = schalterAn, dok = typeof document !== "undefined" ? document : null } = {}) {
  let aktiv = false; try { aktiv = an("planspiel:plan_konzept_1222") === true && an(ZUGANG_SCHALTER) === true; } catch { aktiv = false; }
  if (!dok || !dok.head) return false;
  const da = dok.getElementById(ZUGANG_ID);
  if (!aktiv) { if (da) da.remove(); return false; }
  const s = da || dok.createElement("style");
  if (!da) { s.id = ZUGANG_ID; s.textContent = ZUGANG_CSS; }
  dok.head.appendChild(s);
  return true;
}
zugangSetzen();   // comme design/ : posée dès l'import (le registre n'est chargé que clé AN), puis revue à chaque lecture
export default { id: "zugang", stand: () => { zugangSetzen(); return null; } };
