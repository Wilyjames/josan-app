// ============================================================
//  N4 · 13.12.2026 — ligne 189 du tableau final (M4.2 « journal d'événements relié aux objets », part matériel).
//  Hier, un constat du matériel (Nachbestell-Radar, règle Kompass bestand_niedrig) partait avec objekt_art null : le
//  serveur ne connaissait pas « material ». La migration 20261213730000 élargit objekt_art à « material » ; sous la clé
//  zwilling:material_objekt_1213 (AUS par défaut), le client nomme l'article (référence hachée, jamais un nom en clair)
//  et le serveur l'accepte. AUS : objekt_art null, comme hier, des deux côtés.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const MATERIAL_OBJEKT_SCHALTER = "zwilling:material_objekt_1213";
export function materialObjektAn() { try { return schalterAn(MATERIAL_OBJEKT_SCHALTER) === true; } catch { return false; } }
/** Les règles du Kompass qui nomment un article dans `objekte[0]`. */
export const MATERIAL_REGEL_OBJEKT = Object.freeze({ bestand_niedrig: "material" });
