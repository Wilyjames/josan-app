// ============================================================
//  M10 · LOT T4b (04.12.2026) — « MINDESTBESTAND UNTERSCHRITTEN » MENÉ PAR LE SERVEUR.
//  20261204200140 (material_bestand_ticken, chaque heure) émet ET retire la famille material-bestand:* quand
//  read_from["material:bestand_niedrig_server_1204"] = "an" ET que l'horloge des gardiens tourne (waechter_uhr.aktiv) :
//  exactement la condition du serveur — jamais deux porteurs, jamais aucun. MaterialWaechter lit ceci : sous cette
//  condition il n'émet ni ne retire plus CETTE famille (les trois autres restent à lui). Clé AUS (état livré) : faux,
//  sans aucune lecture ; la sentinelle d'hier, octet pour octet.
//  Fiche : docs/schalter/material-bestand-niedrig-server-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const MATERIAL_BESTAND_SERVER_SCHALTER = "material:bestand_niedrig_server_1204";

/** La clé seule (sans lire l'horloge) : AUS → la sentinelle ne pose même pas la question. */
export function materialBestandServerSchalterAn() {
  try { return schalterAn(MATERIAL_BESTAND_SERVER_SCHALTER) === true; } catch { return false; }
}

/** Le serveur mène-t-il le Mindestbestand ? La clé ET l'horloge en marche (stand lu de waechterUhrLesen). */
export function materialBestandServerFuehrt(stand) {
  return materialBestandServerSchalterAn() && !!(stand && stand.aktiv === true);
}
