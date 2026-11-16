// 09.11.2026 · KOMM-12 · lot ⑤ — l'heure d'une ligne de « Nachrichteninfo », comme la messagerie.
import { tt } from "../../../i18n.js";

const zweistellig = (n) => String(n).padStart(2, "0");
/** « Heute, 18:17 » · « Gestern, 09:02 » · « Fr., 11:10 » · « 02.11., 08:00 » */
export function infoZeit(iso, jetzt = Date.now()) {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return "";
  const uhr = zweistellig(d.getHours()) + ":" + zweistellig(d.getMinutes());
  const tag = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((tag(new Date(jetzt)) - tag(d)) / 86400000);
  if (diff === 0) return tt("Heute") + ", " + uhr;
  if (diff === 1) return tt("Gestern") + ", " + uhr;
  if (diff > 1 && diff < 7) return d.toLocaleDateString("de-DE", { weekday: "short" }) + ", " + uhr;
  return zweistellig(d.getDate()) + "." + zweistellig(d.getMonth() + 1) + "., " + uhr;
}


/** La couleur d'un avatar de la page (hors du cadre Team : pas ses jetons) — palette fixe, stable par nom. */
const FARBEN = ["#00a884", "#53bdeb", "#7f66ff", "#ff7e5f", "#e5a50a", "#25a3a3", "#d6587a", "#5e7ce2"];
export function infoFarbe(name) { let h = 0; for (const ch of String(name || "")) h = (h * 31 + ch.codePointAt(0)) >>> 0; return FARBEN[h % FARBEN.length]; }
