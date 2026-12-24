// A1 (24.12.2026) — Tagesübersicht : ce qui demande une décision, et rien d'autre. PUR (l'horloge est passée).
//  · « ✋ ABSAGE · Offenbach · Sonntag 27.12.2026 » : une Absage pour un jour passé n'est plus une alerte (elle reste dans les messages).
//  · Ist-Zeiten : une saisie qui dit exactement les heures du plan n'a pas d'écart à juger ; elle est rangée à part. Rien n'est confirmé tout seul : la paie attend toujours le oui.
import { splitUhrzeit } from "./format.js";

const tagIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** Le dernier jour nommé avant les deux-points (« … Sonntag 27.12.2026: Grund ») est-il aujourd'hui ou plus tard ? Aucune date lisible : oui, on montre. */
export function absageKommt(text, heute = new Date()) {
  const tage = [...String(text || "").split(": ")[0].matchAll(/(\d{2})\.(\d{2})\.(\d{4})/g)].map((m) => `${m[3]}-${m[2]}-${m[1]}`).sort();
  return !tage.length || tage[tage.length - 1] >= tagIso(heute);
}

const zeit = (x) => { const m = /^\s*(\d{1,2}):?(\d{2})?\s*$/.exec(String(x ?? "")); return m ? `${m[1].padStart(2, "0")}:${m[2] || "00"}` : ""; };
/** [[id, { von, bis }]] et la Schicht du plan (`schicht(id)`) → { abweichend, gleich }. Heure illisible ou Schicht absente : à regarder, jamais « gleich ». */
export function istTeilen(offen, schicht) {
  const abweichend = [], gleich = [];
  for (const x of Array.isArray(offen) ? offen : []) {
    const r = x[1] || {}, e = schicht(x[0]), [v, b] = e ? splitUhrzeit(e.uhrzeit) : [];
    const ist = [zeit(r.von), zeit(r.bis)], plan = [zeit(v), zeit(b)];
    (ist.every(Boolean) && plan.every(Boolean) && ist.join() === plan.join() ? gleich : abweichend).push(x);
  }
  return { abweichend, gleich };
}
