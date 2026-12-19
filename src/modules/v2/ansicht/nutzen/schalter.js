// ============================================================
//  V2 · ÉCRANS · nutzen/schalter.js (C2-ECRAN-NUTZEN, lot 27, 19.12.2026) — clé concept:v2_ecran_nutzen_1219, livrée AUS
//  (fiche docs/schalter/concept-v2-ecran-nutzen-1219.md, Empfehlung: an). L'écran « Nutzen für Josan » (concept 18.6) et
//  « Stufe 4 je Familie » (concept 14.5) n'est visible QUE pour la Geschäftsführung (drole « chefin ») et l'Administrator
//  (« master »). Sans carte, carte illisible, valeur ≠ « an », autre profil, aucun acteur : rien n'est rendu ni calculé.
//  Monté DANS l'écran Pilot (pilot/V2Pilot.jsx, C2-PILOT, même public) : il faut aussi la clé concept:v2_pilot_1219.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { verlaufAkteur } from "../../../../lib/akteurKarte.js";

export const V2_ECRAN_NUTZEN = "concept:v2_ecran_nutzen_1219";
export const NUTZEN_PROFILE = Object.freeze(["chefin", "master"]);

export const ecranNutzenAn = () => { try { return schalterAn(V2_ECRAN_NUTZEN) === true; } catch { return false; } };
// AUDIT FINAL 18.6b (lot I99, compte 2) : « Veränderungen im Zeitraum » (audit1820/bilanzKontext.js) sous la carte Nutzen.
// Clé fix:v2_nutzen_bilanz_1219, livrée AUS (fiche docs/schalter/fix-v2-nutzen-bilanz-1219.md) : AUS = écran identique à l'octet.
export const V2_NUTZEN_BILANZ = "fix:v2_nutzen_bilanz_1219";
export const nutzenBilanzAn = (karte) => {
  try { return karte === undefined ? schalterAn(V2_NUTZEN_BILANZ) === true : !!karte && typeof karte === "object" && karte[V2_NUTZEN_BILANZ] === "an"; } catch { return false; }
};
/** Tous les profils du compte (l'union `droles`, à défaut `drole`), comme `meineProfile` de l'écran Pilot ; `ich` : banc. */
export function darfNutzenSehen(ich) {
  let a = ich;
  if (a === undefined) { try { a = verlaufAkteur(); } catch { a = null; } }
  if (typeof a === "string" || a == null) a = a ? { drole: a } : null;
  if (!a) return false;
  const l = Array.isArray(a.droles) && a.droles.length ? a.droles : a.drole ? [a.drole] : [];
  return l.some((d) => NUTZEN_PROFILE.includes(String(d == null ? "" : d).trim()));
}
