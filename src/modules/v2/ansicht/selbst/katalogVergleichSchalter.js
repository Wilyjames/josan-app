// ============================================================
//  V2 · SELBST · katalogVergleichSchalter.js (compte 3, 20.12.2026) — la clé concept:v2_kataloge_vergleich_1220, livrée AUS.
//  Clé AUS, absente ou autre chose que « an » → V2Selbst rend l'élément d'hier, le même objet, sans aucune lecture.
//  Fiche : docs/schalter/concept-v2-kataloge-vergleich-1220.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_KATALOGE_VERGLEICH = "concept:v2_kataloge_vergleich_1220";
export const katalogeVergleichAn = () => { try { return schalterAn(V2_KATALOGE_VERGLEICH) === true; } catch { return false; } };
