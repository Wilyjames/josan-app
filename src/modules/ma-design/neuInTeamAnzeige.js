// ============================================================
//  08.11.2026 · MA-DESIGN — l'affichage d'une entrée « Neu in Team » (dk-heute.png), hors du fichier de composants
//  (react-refresh/only-export-components) : l'heure aujourd'hui, « gestern » la veille, sinon la date courte (jour
//  local, par date calendaire) ; l'avatar dit la personne (« 2 », « 14 ») ou « D » (Disposition).
// ============================================================
import { tt } from "../../i18n.js";
import { initialen } from "./kopfLogik.js";

// Jour LOCAL de l'appareil (C, 11:06Z) : « aujourd'hui » et « gestern » par date calendaire, jamais par −24 h
// (le 25.10 et le 29.03 durent 25 h et 23 h).
const tagKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
export function neuZeit(ts, jetzt = new Date()) {
  const d = ts ? new Date(ts) : null; if (!d || isNaN(d)) return "";
  const gestern = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() - 1, 12);
  if (tagKey(d) === tagKey(jetzt)) return d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  if (tagKey(d) === tagKey(gestern)) return tt("gestern");
  return d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });
}
export const neuAvatar = (m) => (m.art === "dispo" ? "D" : initialen(m.wer) || "•");
