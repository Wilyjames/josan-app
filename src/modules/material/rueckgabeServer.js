// ============================================================
//  VAGUE 3 · F2 point 4 (30.11.2026) · C14 — « Material-Rückgabe fällig » mené par le serveur.
//  La famille `material-rueckgabe` (20261130192100, material_rueckgabe_fuehren) passe au serveur quand
//  read_from["material:rueckgabe_server_1130"] = "an" ET que waechter_uhr.uebernommen la contient : c'est
//  exactement la condition du serveur, donc jamais deux porteurs, jamais aucun. MaterialWaechter lit ceci.
//  Clé AUS (état livré) : faux, la sentinelle garde la famille comme hier.
// ============================================================
import { serverFuehrt } from "../notifications/waechterUhr.js";
import { schalterAn } from "../../lib/schalterKarte.js";

export const MATERIAL_RUECKGABE_SERVER_SCHALTER = "material:rueckgabe_server_1130";
/** La famille, à son préfixe dans waechter_uhr.uebernommen (CHECK élargi par 20261130192100). Hors de
 *  WAECHTER_FAMILIEN (waechterUhr.js) à dessein : celle-ci nomme les quatre familles de 20261031122000. */
export const MATERIAL_RUECKGABE_FAMILIE = "material-rueckgabe";

/** La clé seule (sans lire l'horloge) : AUS → la sentinelle ne pose même pas la question. */
export function materialRueckgabeServerSchalterAn() {
  try { return schalterAn(MATERIAL_RUECKGABE_SERVER_SCHALTER) === true; } catch { return false; }
}

/** Le serveur mène-t-il « Rückgabe fällig » ? La clé ET la famille dans `uebernommen` (stand lu de l'horloge). */
export function materialRueckgabeServerFuehrt(stand) {
  return materialRueckgabeServerSchalterAn() && serverFuehrt(stand, MATERIAL_RUECKGABE_FAMILIE);
}
