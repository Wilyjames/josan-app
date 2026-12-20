// ============================================================
//  V2 · ANSICHT · texte1220.js (compte 3, 20.12.2026, constats des captures du train 7) — DEUX TEXTES À L'ÉCRAN.
//  Clé fix:v2_texte_1220, livrée AUS (absente, illisible, ≠ « an ») : chaque fonction rend la valeur reçue, telle quelle
//  (même objet) → l'écran d'hier à l'octet.
//  AN :
//   · `wissenAmTitel` : le titre de la carte « Passé: damals gewusst, heute bekannt » (zeitluecken1220/WissenAm.jsx) passe en
//     allemand : « Damals gewusst, heute bekannt » (aucun mot français dans l'interface) ;
//   · `zeilenText` : la phrase de la liste à la Bezugszeit (zeit/audit13.js, montrée par zeit/V2ZeitBand.jsx) accorde le
//     nombre : « 1 Zeile zur Bezugszeit », « 1 spätere Korrektur getrennt » (le pluriel reste pour 0 et pour 2 et plus).
//  PUR : seule la carte des clés est lue. Aucune donnée, aucun nom, aucun montant.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_TEXTE_SCHALTER = "fix:v2_texte_1220";
export const v2TexteAn = () => { try { return schalterAn(V2_TEXTE_SCHALTER) === true; } catch { return false; } };

export const WISSEN_AM_TITEL_DE = "Damals gewusst, heute bekannt";

/** Le titre de la carte « deux lectures ». AUS : `alt`, tel quel. */
export function wissenAmTitel(alt, an = v2TexteAn()) { return an ? WISSEN_AM_TITEL_DE : alt; }

/** La phrase « n Zeilen zur Bezugszeit · n spätere Korrekturen getrennt », accordée au singulier pour 1. AUS : telle quelle. */
export function zeilenText(text, an = v2TexteAn()) {
  if (!an || typeof text !== "string") return text;
  return text.replace(/(^|[^\d,.])1 Zeilen zur Bezugszeit/, "$11 Zeile zur Bezugszeit").replace(/(^|[^\d,.])1 spätere Korrekturen getrennt/, "$11 spätere Korrektur getrennt");
}
