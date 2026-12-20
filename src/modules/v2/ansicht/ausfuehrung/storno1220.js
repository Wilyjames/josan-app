// ============================================================
//  LOT concept:v2_storno_bedingungen_1220 (20.12.2026, compte 3) — concept 14.4, l. 1043 (« si renoncement : la voiture peut-elle
//  être annulée, à quel coût, avec quelle autorisation ») dans l'écran d'exécution. PUR, lecture seule, rien n'est annulé ici.
//  Calcul : ausfuehrung/storno1220.js. Clé AUS : stornoZeilen rend [] — l'écran est celui d'avant.
//  Fiche : docs/schalter/concept-v2-storno-bedingungen-1220.md.
// ============================================================
import { stornoBedingungenAn } from "./schalter.js";
import { verzichtBedingungen } from "../../ausfuehrung/storno1220.js";

/** Les lignes « Bei Verzicht » d'un dossier tombé (AUS → []). */
export function stornoZeilen(karte, d, { alle = [], gesteVon = () => null } = {}) {
  if (!stornoBedingungenAn(karte)) return [];
  const l = verzichtBedingungen(d, alle, gesteVon);
  if (!l) return [];
  if (!l.length) return ["Bei Verzicht: nichts Ausgeführtes zum selben Objekt zu stornieren"];
  return l.map((b) => `Bei Verzicht — ${b.name}: stornierbar ${b.moeglich} · Kosten: ${b.kosten} · Berechtigung: ${b.berechtigung} · ${b.bedingung}`);
}
