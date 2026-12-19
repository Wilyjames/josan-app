// ============================================================
//  I157 · C2-HOMONYME-MA (COORDINATION 2, 19.12.2026) — le Mitarbeiter ne voit que LUI-MÊME, par son id.
//  `read_from["fix:ma_nur_id_1219"] = "an"`, STANDARD AUS : absente ou toute autre valeur → les lecteurs
//  font comme avant (le nom décide quand la case n'a pas de maId), sortie identique à l'octet.
//  AN : pour le compte Mitarbeiter, une case du plan ou une donnée SANS maId n'est jamais à lui — un
//  homonyme (même nom, autre fiche) ne lui prête plus sa Schicht ni son Antrag. Le bureau : inchangé.
//  Fiche : docs/schalter/fix-ma-nur-id-1219.md. Pur, lit la carte par le lecteur pur (schalterKarte.js).
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const MA_NUR_ID_SCHALTER = "fix:ma_nur_id_1219";
export function maNurIdAn() {
  try { return schalterAn(MA_NUR_ID_SCHALTER) === true; } catch { return false; }
}
const t = (s) => String(s == null ? "" : s).trim();
/** Sous AN : la donnée est-elle à cette fiche ? Seulement si les DEUX ids existent et sont égaux. */
export const nurMitId = (datenMaId, ficheMaId) => !!t(datenMaId) && !!t(ficheMaId) && t(datenMaId) === t(ficheMaId);
/** Sous AN : seulement les éléments dont le maId est celui de la fiche (sans fiche : aucun). AUS : la liste, même référence. */
export function nurMeine(liste, ficheMaId, maIdVon = (x) => x && x.maId) {
  if (!maNurIdAn() || !Array.isArray(liste)) return liste;
  return liste.filter((x) => nurMitId(maIdVon(x), ficheMaId));
}
