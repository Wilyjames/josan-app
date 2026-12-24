// ZWILLING-SMART-4 · 24.12.2026 — le lundi d'une semaine gardée (jour ISO, instant UTC ou étiquette), lu à Berlin. À part : `uebernehmen.js` et `gebraucht.js` en ont besoin tous les deux.
import { berlinTeile, isoWoche, istIsoTag, plusTage } from "../v2/kern/index.js";
const txt = (v) => (v == null ? "" : String(v)).trim();

export function montagVon(w) {
  const m = w && w.monday;
  if (typeof m === "string" && istIsoTag(m)) return isoWoche(m).montag;
  if (m) { const d = new Date(m); if (!Number.isNaN(d.getTime())) return isoWoche(berlinTeile(Math.floor(d.getTime() / 60000)).tag).montag; }
  const t = txt(w && w.tag).slice(0, 10);
  return istIsoTag(t) ? isoWoche(t).montag : null;
}
/** Le lundi de la semaine de `heute`, `n` semaines plus tard (« diese Woche » 0, « nächste Woche » 1). */
export const montagAb = (heute, n = 0) => plusTage(isoWoche(heute).montag, 7 * n);
