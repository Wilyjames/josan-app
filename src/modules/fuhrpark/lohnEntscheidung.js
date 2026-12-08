// ============================================================
//  AUDIT 08.12.2026 (B1) — LA DÉCISION DU LOHN SUR UNE RETENUE PROPOSÉE PAR LE
//  FUHRPARK, LUE (JAMAIS ÉCRITE) PAR LE FUHRPARK.
//
//  La décision vit dans state:lohnabzug_fuhrpark (lohn/fuhrparkAbzug.js, écrite
//  sous lohn.write seulement). Le Fuhrpark la LIT pour ne plus retirer une
//  retenue que le Lohn a confirmée, et pour rouvrir l'Ereignis après un refus.
//
//  DROIT DE LECTURE : la clé tombe sous app_state_ist_lohn (state:lohn%,
//  migrations 20260813120000 et 20261113432370) : lohn.select seul la lit. Un
//  profil Fuhrpark SANS lohn.select lit donc « rien » (ligne filtrée) — ce
//  module rend alors [] et l'écran se comporte comme avant. Une migration
//  (droit de lecture nommé pour le Fuhrpark sur cette clé) est NÉCESSAIRE pour
//  que le correctif vaille pour lui ; elle n'est pas posée ici (rien n'est
//  contourné côté client).
// ============================================================
import { sGet } from "../../lib/storage.js";
import { bussgeldAbzugAn } from "./bussgeld.js";

export const LOHNABZUG_FUHRPARK_KEY_LESEN = "state:lohnabzug_fuhrpark";   // = lohn/fuhrparkAbzug.js#LOHNABZUG_FUHRPARK_KEY (pas d'import : la paie reste hors du paquet Fuhrpark)

/** Les décisions du Lohn ([] quand illisible, AUS ou absentes). */
export async function lohnEntscheidungenLesen() {
  if (!bussgeldAbzugAn()) return [];
  try {
    const x = await sGet(LOHNABZUG_FUHRPARK_KEY_LESEN, null);
    return Array.isArray(x && x.entscheidungen) ? x.entscheidungen : [];
  } catch { return []; }
}
