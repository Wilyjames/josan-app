// ============================================================
//  23.12.2026 — L'INTERRUPTEUR GÉNÉRAL « Plansperre: aus / ein » (ordre du Chef :
//  « sans la Sperre il ne doit y avoir aucun blocage »).
//  `read_from["plansperre.haupt_1223"] = "aus"` : aucun papier ne ferme plus
//  personne, au client (`maPlanbar`) comme au serveur
//  (`plansperre_haupt_ein()`, migration 20261223152000). Absent ou toute autre
//  valeur : EIN, l'état d'aujourd'hui — les cases décident.
//  Fiche : docs/schalter/plansperre-haupt-1223.md. Module-feuille (la V2 sans paie le lit aussi).
// ============================================================
import { readFromKarte } from "../../lib/schalterKarte.js";

export const PLANSPERRE_HAUPT_SCHALTER = "plansperre.haupt_1223";
export function plansperreHauptAn() {
  try { const k = readFromKarte(); return gemerkt && gemerkt.karte === k ? gemerkt.an : k[PLANSPERRE_HAUPT_SCHALTER] !== "aus"; } catch { return true; }
}
/** Après le geste réussi (plansperreHauptSetzen1223.js) : ce navigateur suit tout de suite, sans attendre la prochaine lecture
 *  de la carte (5 minutes). Dès qu'une carte neuve arrive, elle seule compte. */
let gemerkt = null;
export function plansperreHauptMerken(an) { try { gemerkt = { karte: readFromKarte(), an: !!an }; } catch { gemerkt = null; } }

/** Interrupteur général AUS : le verdict de `maPlanbar` devient « planbar » ; ce qui aurait fermé reste lisible en
 *  Hinweise. EIN, ou une question d'essai (`opt.trotzHaupt`, l'écran qui compte « qui serait bloqué ») : le MÊME objet. */
export function ohneHauptsperre(r, opt = null) {
  if (!r || r.planbar || (opt && opt.trotzHaupt) || plansperreHauptAn()) return r;
  return { planbar: true, gruende: [], gesperrteFunktionen: [], alleFunktionen: false,
    hinweise: [...(r.hinweise || []), ...r.gruende.map((g) => ({ ...g, hinweis: true }))] };
}
