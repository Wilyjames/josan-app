// ============================================================
//  V2 · ÉCRANS · nutzen/schalter.js (C2-ECRAN-NUTZEN, lot 27, 19.12.2026) — clé concept:v2_ecran_nutzen_1219, livrée AUS
//  (fiche docs/schalter/concept-v2-ecran-nutzen-1219.md, Empfehlung: an). L'écran « Nutzen für Josan » (concept 18.6) et
//  « Stufe 4 je Familie » (concept 14.5) n'est visible QUE pour la Geschäftsführung (drole « chefin ») et l'Administrator
//  (« master »). Sans carte, carte illisible, valeur ≠ « an », autre profil, aucun acteur : rien n'est rendu ni calculé.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { verlaufAkteur } from "../../../../lib/akteurKarte.js";

export const V2_ECRAN_NUTZEN = "concept:v2_ecran_nutzen_1219";
export const NUTZEN_PROFILE = Object.freeze(["chefin", "master"]);

export const ecranNutzenAn = () => { try { return schalterAn(V2_ECRAN_NUTZEN) === true; } catch { return false; } };
export function darfNutzenSehen(drole) {
  let d = drole;
  if (d === undefined) { try { d = (verlaufAkteur() || {}).drole; } catch { d = null; } }
  return NUTZEN_PROFILE.includes(String(d == null ? "" : d).trim());
}
