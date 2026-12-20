// ============================================================
//  18.12.2026 · R7-FIX — « DEUX ONGLETS, MÊME KASTEN » : la clé et les règles pures.
//  read_from["fix:wochenplan_gleichzeitig_1218"] === "an" (AUS par défaut ; fiche
//  docs/schalter/fix-wochenplan-gleichzeitig-1218.md). AUS : chaque fonction rend ce que l'écran d'aujourd'hui fait.
//   · (C) le dernier souffle du champ `spaetMs` : src/components/stabilesFeldAtem.js ;
//   · `planHinweiseFuerMeldung` : les FAITS de la fusion (planMerge : `{ code, pfad }`, p. ex. kasten_ohne_kennung)
//     ne sont pas un enregistrement « à moitié » — ils partaient en toast rouge « Die Woche ist nur zur Hälfte
//     gespeichert … ([object Object]) » après chaque fusion réussie (mesuré à sec, R7 ①②). Sous AN, seuls les codes
//     du magasin (chaînes, p. ex. kv_kopie_misslungen) restent un demi-enregistrement ;
//   · `konfliktFeldName` : le conflit sur le nom de la Baustelle (planMerge.konfliktOrt → art « titel ») portait le
//     chemin brut « blocks.0.titles.0 » ; sous AN : « Baustellen-Name ».
// ============================================================
import { schalterAn } from "../data/backendFlag.js";

export const WOCHENPLAN_GLEICHZEITIG_SCHALTER = "fix:wochenplan_gleichzeitig_1218";
export function wochenplanGleichzeitigAn() { try { return schalterAn(WOCHENPLAN_GLEICHZEITIG_SCHALTER) === true; } catch { return false; } }

/** Ce que `planHinweiseMelden` (App.jsx) doit dire comme demi-enregistrement. AUS : la liste telle quelle. */
export function planHinweiseFuerMeldung(hinweise, an = wochenplanGleichzeitigAn) {
  if (!Array.isArray(hinweise) || !an()) return hinweise;
  return hinweise.filter((h) => typeof h === "string");
}

/** Le nom du champ d'un conflit quand le panneau n'en a pas (`ort` = planMerge.konfliktOrt). AUS : null. */
export function konfliktFeldName(ort, an = wochenplanGleichzeitigAn) {
  return ort && ort.art === "titel" && an() ? "Baustellen-Name" : null;
}

/** Le conflit ouvert du NOM de ce Kasten (`planKonflikte` d'App : `{ tag, liste:[{pfad, meins, server}] }`), pour que
 *  le champ le dise aussi. AUS, autre semaine, pas de conflit sur blocks.<bi>.titles.* : null. */
export function titelKonflikt(planKonflikte, tag, bi, an = wochenplanGleichzeitigAn) {
  if (!planKonflikte || !Array.isArray(planKonflikte.liste) || planKonflikte.tag !== tag || bi == null || !an()) return null;
  const k = planKonflikte.liste.find((x) => x && String(x.pfad || "").startsWith(`blocks.${bi}.titles.`) && x.meins != null && String(x.meins) !== "");
  return k ? { mein: String(k.meins), jetzt: k.server == null ? "" : String(k.server) } : null;
}
