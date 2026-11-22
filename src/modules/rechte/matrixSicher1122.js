// ============================================================
//  M8 · NUIT 22.11.2026 · E2 (lot a/wagon-4-1-1111, part MOD-RECHTE / REV-RECHTE)
//  INTERRUPTEUR `rechte:matrix_sicher_1122` — AUS par défaut.
//
//  La partie écran de mod-rechte et rev-rechte est sortie de la prod avec la
//  migration 303000 (train 32, 662479e7c7 « rev-rechte SORT », garde
//  rollen-inventar-wache). Les défauts d'écran sont restés ; ils sont repris ici,
//  SANS migration et sans droit changé :
//   · « Alle Rechte » (RechteMatrixRollen) : chaque Haken reste verrouillé
//     jusqu'à SA réponse (un second Haken ne libère plus le premier) ; la
//     recherche ignore les espaces au bord (clavier du téléphone) ; chaque Haken
//     et le champ de recherche portent un nom (aria-label) ; la réponse
//     rechte_katalog d'un ancien client n'écrase plus le catalogue ;
//   · « Module je Profil » : l'état actuel d'un module figure dans sa liste
//     même s'il n'est pas un choix offert (Mitarbeiter › Mein Konto « Kein »).
//  AUS (absent, autre valeur, carte illisible) = l'écran d'hier, octet pour octet.
//  Fiche : docs/schalter/rechte-matrix-sicher-1122.md.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const RECHTE_MATRIX_SICHER_SCHALTER = "rechte:matrix_sicher_1122";

/** `true` seulement si read_from["rechte:matrix_sicher_1122"] vaut exactement "an". */
export function matrixSicherAn() {
  try { return schalterAn(RECHTE_MATRIX_SICHER_SCHALTER) === true; } catch { return false; }
}
