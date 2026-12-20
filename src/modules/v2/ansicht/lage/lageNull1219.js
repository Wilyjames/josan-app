// ============================================================
//  V2 · LAGE — « 0 » sans source (ROUGES 19.12.2026, relevé « sources coupées » sur la prod 0cf942c777).
//  Clé fix:v2_lage_null_1219, livrée AUS. AUS : modell.js calcule comme avant, à l'octet (rien d'ici n'est appelé).
//  AN :
//   D1 · Kennzahl « Einsatzbereitschaft » : « nicht gemessen » quand les heures de source inconnue couvrent tout le
//        dénominateur, ou quand le numérateur vaut 0 alors qu'une partie des heures a une source inconnue
//        (avant : « 0 % » mesuré avec « 16 Std. Quelle unbekannt » sur 16 Std.).
//   D2 · Zeitleiste : une étendue lue INCONNUE (bis absent) ne compte plus comme lue — un horizon sans étendue lue
//        connue dit « nicht gelesen », sauf s'il porte des Einsätze effectivement lus (leur nombre est alors vrai) ;
//        « Historie » n'est lue que si une source d'historique l'est (option `historie`) ou si des Einsätze lus y tombent.
//  Aucune écriture, aucun réseau, aucune paie.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_LAGE_NULL = "fix:v2_lage_null_1219";
export const lageNullAn = () => { try { return schalterAn(V2_LAGE_NULL) === true; } catch { return false; } };

const zahl = (m) => (m && typeof m === "object" ? (Number.isFinite(m.wert) ? m.wert : null) : (Number.isFinite(m) ? m : null));

/** D1 : la préparation n'est pas mesurable quand la source inconnue couvre tout, ou quand rien n'est prêt faute de source. */
export function bereitschaftUnbestimmt(eb) {
  if (!eb) return true;
  const n = zahl(eb.nenner), z = zahl(eb.zaehler), u = Number(eb.quelleUnbekannt || 0);
  if (!(u > 0)) return false;
  return n == null || u >= n || z === 0;
}

/** D2 : un horizon de la frise est-il lu ? `vorher` = début de l'horizon (minutes après jetzt), `gelesenBis` = fin lue connue ou null. */
export function horizontGelesen({ key, vorher = 0, gelesenBis = null, anzahl = 0, historie = false }) {
  if (key === "jetzt") return true;
  if (key === "vergangen") return historie === true || anzahl > 0;
  if (gelesenBis != null) return gelesenBis > vorher;
  return anzahl > 0;
}
