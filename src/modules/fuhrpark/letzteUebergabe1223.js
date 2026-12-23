// ressourcen:info_1223 — ce que le dernier protocole signé dit de la voiture : km-Stand, réservoir, défauts. Rien n'est deviné.
import { berlinTag } from "../../lib/dates.js";
import { letztesProtokoll } from "./logic.js";

/** → une phrase allemande. `protokolle` non lus (null) : "" ; aucun protocole : le dit. */
export function letzteUebergabeText(protokolle, fahrzeugId) {
  if (!Array.isArray(protokolle)) return "";
  const p = letztesProtokoll(protokolle, fahrzeugId);
  if (!p) return "Noch kein Übergabe-Protokoll: km-Stand und Mängel nicht bekannt";
  const t = berlinTag(p.ts), km = Number(p.km), text = (s) => String(s || "").trim();
  return [`${p.art === "rueckgabe" ? "Rückgabe" : "Übergabe"}${t ? ` am ${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : ""}`,
    km > 0 ? `${km.toLocaleString("de-DE")} km` : "km-Stand nicht eingetragen", p.tank ? `Tank ${text(p.tank)}` : "",
    text(p.maengel) ? `Mängel: ${text(p.maengel)}` : "keine Mängel eingetragen"].filter(Boolean).join(" · ");
}
