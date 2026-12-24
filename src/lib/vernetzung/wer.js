// ============================================================
//  QUI A DÉCIDÉ (23.12.2026, COORD4) — la trace d'un geste du Zwilling nomme la PERSONNE qui a dit Ja (ou Rückgängig), plus jamais « Zwilling ».
//  `ctx.mensch === true` : posé par ausfuehren.js quand la personne qui a décidé est celle de cette session. `ctx.person` : le Ja vient d'une autre
//  session, le serveur la nomme (entschieden_name, 20261223462000). Ni l'un ni l'autre (niveau 4, le délai est passé) : « Zwilling », la vérité aussi.
//  Le nom est écrit NU, comme les écrans de l'app l'écrivent : des portes le comparent (Vier-Augen des heures de bureau, « gleiche Person »
//  d'une Abweichung) ; avec un ajout, ou avec « Zwilling », ces contrôles ne voyaient personne. Le chemin est dit dans le motif, là où le geste en a un.
//  Le nom est celui de la session ouverte (ich.js) ; lu au moment d'écrire. PUR.
// ============================================================
import { ich } from "./ich.js";

export const ZWILLING = "Zwilling";
export const UEBER = "über Mein digitaler Zwilling";
export const wer = (ctx) => { const i = ctx && ctx.mensch === true ? ich() : null; return i ? i.name : (ctx && ctx.mensch !== true && ctx.person) || ZWILLING; };
export const grundVon = (ctx) => (wer(ctx) === ZWILLING ? "Vorschlag des Zwillings" : UEBER);
/** Quelques portes jugent un PROFIL, pas un nom (« wer das gegeben hat, oder höher ») : avec un nom elles refusaient toujours. Le profil de la session. */
export const rolleVon = (ctx) => { const i = ich(); return i ? i.drole : wer(ctx); };
