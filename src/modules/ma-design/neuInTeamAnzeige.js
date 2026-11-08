// ============================================================
//  08.11.2026 · MA-DESIGN — l'affichage d'une entrée « Neu in Team » (dk-heute.png), hors du fichier de composants
//  (react-refresh/only-export-components) : l'heure aujourd'hui, « gestern » la veille, sinon la date courte (jour de
//  Berlin) ; l'avatar dit la personne (« 2 », « 14 ») ou « D » (Disposition).
// ============================================================
import { tt } from "../../i18n.js";
import { initialen } from "./kopfLogik.js";

const berlinTagIso = (d) => d.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
export function neuZeit(ts, jetzt = new Date()) {
  const d = ts ? new Date(ts) : null; if (!d || isNaN(d)) return "";
  const g = new Date(jetzt.getTime() - 86400000);
  if (berlinTagIso(d) === berlinTagIso(jetzt)) return d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
  if (berlinTagIso(d) === berlinTagIso(g)) return tt("gestern");
  return d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" });
}
export const neuAvatar = (m) => (m.art === "dispo" ? "D" : initialen(m.wer) || "•");
