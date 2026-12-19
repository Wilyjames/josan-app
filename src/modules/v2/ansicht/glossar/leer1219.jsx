// ============================================================
//  V2 · GLOSSAR · RACCORD I158c (plan 1217, §19.2, 19.12.2026) — la clé fix:v2_glossar_leer_1219, AUS par défaut.
//  AN : une liste de termes vide (ou illisible) ne laisse plus un volet muet : « Begriffe: nicht gelesen ».
//  AUS : leerZeile() rend null → V2Glossar rend exactement ce qu'il rendait (la liste vide = aucun terme).
//  Le glossaire reste une constante du code (aucune source lue). Fiche : docs/schalter/fix-v2-glossar-leer-1219.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const GLOSSAR_LEER_SCHALTER = "fix:v2_glossar_leer_1219";
export const glossarLeerAn = (karte = schalterAn) => { try { return karte(GLOSSAR_LEER_SCHALTER) === true; } catch { return false; } };

/** [dt, dd] « Begriffe: nicht gelesen » quand la clé est AN et la liste vide ; sinon null (rien ajouté). */
export function leerZeile(begriffe, tt = (x) => x, karte = undefined) {
  if (!glossarLeerAn(karte) || (Array.isArray(begriffe) && begriffe.length)) return null;
  return [<dt key="leer-t">{tt("Begriffe")}</dt>, <dd key="leer-d">{tt("nicht gelesen")}</dd>];
}
