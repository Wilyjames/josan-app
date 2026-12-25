// C2-UEBUNG M4 (23.12.2026) : la liste « Rechnung fehlt » que la file vient de calculer (useC2Quellen), pour un écran qui la redit (TodoEcke, Vorschläge).
// Une liste, un calcul : le second écran ne peut pas dire un autre nombre. null = la clé est éteinte (l'écran garde sa règle d'hier) ;
// [] = rien, pas lu, ou pas le droit : un Vorschlag ne se fait que sur du lu.
import { useSyncExternalStore } from "react";
import { n3An, N3_SCHALTER } from "../../lib/business1213.js";

const LEER = Object.freeze([]);
let stand = LEER; const hoerer = new Set();
/** `liste` : [{ id, baustelle, tag }] de rechnungFehltQuelle ; tout le reste (pas lu, refusé) vide l'état. */
export function rechnungFehltMerken(liste) { const neu = Array.isArray(liste) && liste.length ? liste : LEER; if (neu !== stand) { stand = neu; for (const f of hoerer) f(); } }
/** Une ligne « ältere Wochen » (rechnungWochen1223.js) redevient ses semaines. La liste dans la forme qu'attend autoTodos : [{ key, baustelle, datum }]. */
export const rechnungFehltFuerTodo = (liste) => liste.flatMap((x) => (Array.isArray(x.wochen) ? x.wochen.map((w) => ({ ...w, baustelle: x.baustelle })) : [x])).map((x) => ({ key: x.id, baustelle: x.baustelle, datum: x.tag ? new Date(`${x.tag}T00:00:00`) : null, ...(x.alle ? { titel: "Rechnungsregister ist leer", satz: x.satz } : null) }));
const an = (f) => { hoerer.add(f); return () => hoerer.delete(f); };
export function useRechnungFehlt() { const l = useSyncExternalStore(an, () => stand, () => stand); return n3An(N3_SCHALTER.rechnungFehltAlle) ? l : null; }
/** Le même état, hors de React (vorschlaege.js, pour Wily). */
export const rechnungFehltJetzt = () => (n3An(N3_SCHALTER.rechnungFehltAlle) ? stand : null);
