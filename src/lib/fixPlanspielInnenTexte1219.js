// ============================================================
//  PLANSPIEL-2 · 19.12.2026 — TEXTE DES INTÉRIEURS (relevé de PLANSPIEL-3, LIVRAISON §B, clés innen_* à 390 ; ordre COORD) :
//  des textes de chantier étaient visibles dans les intérieurs — « läuft im Code », « Kraftstoff (Innen) ↗ ». Un écran dit un vrai
//  nom lu, sinon il se tait. Sous la clé des correctifs de texte du Planspiel, fix:planspiel_texte_1219 (AUS = hier, à l'octet).
//  Module sans React ni Supabase : il lit la carte des clés (schalterKarte), comme lib/fixPlanspielNull1218.js.
// ============================================================
import { readFromKarte } from "./schalterKarte.js";

export const FIX_PLANSPIEL_TEXTE_SCHALTER = "fix:planspiel_texte_1219";
// « an » ou « ein », comme la partie ville de la même clé (docs/planspiel-1215/plan/p1b-app.js#TEXT_FIX, PLANSPIEL-3)
export const innenTexteAn = (karte = readFromKarte) => { try { const k = karte(), v = k && typeof k === "object" ? k[FIX_PLANSPIEL_TEXTE_SCHALTER] : null; return v === "an" || v === "ein"; } catch { return false; } };

/** Les états de chantier → le mot de l'écran (zwilling.js : un élément de la ville programmé ou non). Inconnu → tel quel. */
export const ZUSTAND_KLAR = Object.freeze({ "läuft im Code": "in Betrieb", "noch nicht programmiert": "geplant" });
export function zustandKlar(text, o = {}) {
  if (!innenTexteAn(o.karte)) return text;
  return typeof text === "string" && Object.prototype.hasOwnProperty.call(ZUSTAND_KLAR, text) ? ZUSTAND_KLAR[text] : text;
}

/** Une source non lue dont la clé n'a pas de mot allemand (quelleWort la rend telle quelle : « zzz: nicht gelesen. »)
 *  → AN : « Eine weitere Quelle: nicht gelesen. » (jamais une clé de machine à l'écran ; rien d'inventé). AUS : tel quel. */
export const NICHT_GELESEN_OHNE_WORT = "Eine weitere Quelle: nicht gelesen.";
export function nichtGelesenKlar(anzeige, id, o = {}) {
  if (!innenTexteAn(o.karte)) return anzeige;
  const k = id == null ? "" : String(id).trim();
  return k && anzeige === `${k}: nicht gelesen.` ? NICHT_GELESEN_OHNE_WORT : anzeige;
}
