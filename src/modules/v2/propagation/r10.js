// ============================================================
//  V2-TERRAIN LOT R10 (plan 1217, 18.12.2026) — LES ARTS DU SERVEUR NÉES DE 20261218500000 (v2_ereignisse_r10_ticken),
//  rattachées aux lignes §12.1 du catalogue (ereignisse.js). Clé concept:v2_ereignisse_r10_1218 (même nom au serveur).
//  AUS : r10DefId rend null pour tout → ereignisDefFuerArt et ereignisNormalisieren rendent ce qu'ils rendaient hier.
//  « panne » n'est pas ici : la porte zwilling_ereignis_melden la connaissait déjà (ligne « panne » du catalogue).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_EREIGNISSE_R10 = "concept:v2_ereignisse_r10_1218";
export const r10An = () => { try { return schalterAn(V2_EREIGNISSE_R10) === true; } catch { return false; } };

/** art du serveur → id de la ligne §12.1 qui la porte. */
export const R10_ARTEN = Object.freeze({
  material_defekt: "material_fehlt",   // 12.1 Matériel absent ou retour défectueux
  schicht_offen: "schicht_ende",       // 12.1 Fin de vacation (Feierabend manquant)
  schicht_ende: "schicht_ende",        // 12.1 Fin de vacation (constat)
});

/** La source serveur, par ligne (ce que l'écran peut citer) ; seulement clé AN. */
export const R10_QUELLE = "migrations/20261218500000_v2_ereignisse_r10.sql (v2_ereignisse_r10_ticken, Job v2-ereignisse-r10)";

/** L'id de ligne §12.1 pour une art du serveur R10 ; null si la clé est AUS ou si l'art n'est pas une art R10. */
export function r10DefId(art, an = r10An) {
  const id = Object.prototype.hasOwnProperty.call(R10_ARTEN, art) ? R10_ARTEN[art] : null;
  if (!id) return null;
  try { return an() ? id : null; } catch { return null; }
}
