// ============================================================
//  MT-05 · P064-02 (train 41, décision M5 …5wf7) — LE BROUILLON PÉRIMÉ.
//  Deux personnes ouvrent « ✎ Bearbeiten » sur la même location. La première
//  enregistre. La seconde enregistre ensuite SON brouillon, ouvert avant :
//  tout ce que la première avait écrit disparaissait sans un mot.
//  Le brouillon emporte l'état qu'il a LU (`stand`, mieteGesten.entwurfAus) ;
//  la porte le rejuge. Refus NEUF, donc interrupteur AUS (PROTOCOLE §5)
//  `read_from["material:entwurf_veraltet_pruefen"] = "an"`.
//  AUS : l'enregistrement d'aujourd'hui, le dernier qui écrit gagne.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const ENTWURF_VERALTET_SCHALTER = "material:entwurf_veraltet_pruefen";

export function entwurfVeraltetPruefen() {
  try { return schalterAn(ENTWURF_VERALTET_SCHALTER); } catch { return false; }
}

/** Vrai quand le brouillon a été ouvert sur un état qui n'est plus celui du magasin.
 *  Un brouillon SANS `stand` (création, onglet d'avant) n'est jamais jugé. */
export function entwurfVeraltet(alt, daten) {
  if (!entwurfVeraltetPruefen()) return false;
  if (!alt || !daten || !("stand" in daten)) return false;
  return (daten.stand || null) !== (alt.geaendertAm || alt.createdAt || null);
}
